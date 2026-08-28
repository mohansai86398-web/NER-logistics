import { FieldIncidentReport } from '../types/index.js';
import { api } from './client.js';

const OFFLINE_QUEUE_KEY = 'ner_offline_field_reports_queue';
const OFFLINE_SYNC_LOG_KEY = 'ner_offline_sync_logs';

export interface QueuedIncidentReport {
  id: string;
  data: Omit<FieldIncidentReport, 'id' | 'createdAt'>;
  queuedAt: string;
  retryCount: number;
  lastError?: string;
  status: 'PENDING' | 'SYNCING' | 'FAILED' | 'SYNCED';
}

export interface SyncLogEntry {
  id: string;
  timestamp: string;
  count: number;
  status: 'SUCCESS' | 'PARTIAL' | 'FAILED';
  message: string;
}

export type OfflineQueuedReport = QueuedIncidentReport;

class OfflineQueueManager {
  private queue: QueuedIncidentReport[] = [];
  private syncLogs: SyncLogEntry[] = [];
  private isOnline: boolean = typeof navigator !== 'undefined' ? navigator.onLine : true;
  private isSimulatedOffline: boolean = false;
  private isSyncing: boolean = false;
  private lastSyncTime: string | null = null;
  private listeners: ((queue: QueuedIncidentReport[], isEffectiveOnline: boolean, isSyncing: boolean) => void)[] = [];

  constructor() {
    this.loadFromStorage();
    this.loadLogsFromStorage();

    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => {
        this.isOnline = true;
        this.notify();
        if (!this.isSimulatedOffline) {
          this.autoSync();
        }
      });

      window.addEventListener('offline', () => {
        this.isOnline = false;
        this.notify();
      });
    }
  }

  private loadFromStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(OFFLINE_QUEUE_KEY);
      if (raw) {
        this.queue = JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error reading offline incident queue:', err);
      this.queue = [];
    }
  }

  private saveToStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(this.queue));
    } catch (err) {
      console.error('Error persisting offline incident queue:', err);
    }
  }

  private loadLogsFromStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      const raw = localStorage.getItem(OFFLINE_SYNC_LOG_KEY);
      if (raw) {
        this.syncLogs = JSON.parse(raw);
      }
    } catch (err) {
      console.error('Error reading sync logs:', err);
      this.syncLogs = [];
    }
  }

  private saveLogsToStorage() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(OFFLINE_SYNC_LOG_KEY, JSON.stringify(this.syncLogs.slice(0, 30)));
    } catch (err) {
      console.error('Error persisting sync logs:', err);
    }
  }

  public getQueue(): QueuedIncidentReport[] {
    return [...this.queue];
  }

  public getPendingCount(): number {
    return this.queue.filter(q => q.status === 'PENDING' || q.status === 'FAILED').length;
  }

  public getSyncLogs(): SyncLogEntry[] {
    return [...this.syncLogs];
  }

  public getIsOnline(): boolean {
    return this.isOnline && !this.isSimulatedOffline;
  }

  public isSimulated(): boolean {
    return this.isSimulatedOffline;
  }

  public getLastSyncTime(): string | null {
    return this.lastSyncTime;
  }

  public setSimulatedNetworkStatus(online: boolean) {
    this.isSimulatedOffline = !online;
    this.notify();
    if (online && this.isOnline) {
      this.autoSync();
    }
  }

  public subscribe(listener: (queue: QueuedIncidentReport[], isOnline: boolean, isSyncing: boolean) => void): () => void {
    this.listeners.push(listener);
    listener(this.queue, this.getIsOnline(), this.isSyncing);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notify() {
    const effectiveOnline = this.getIsOnline();
    this.listeners.forEach(l => l(this.queue, effectiveOnline, this.isSyncing));
  }

  public async enqueue(report: Omit<FieldIncidentReport, 'id' | 'createdAt'>): Promise<{
    syncedImmediately: boolean;
    queuedOffline: boolean;
    incident?: FieldIncidentReport;
    queuedItem?: QueuedIncidentReport;
  }> {
    const clientId = `offline_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    const queuedItem: QueuedIncidentReport = {
      id: clientId,
      data: {
        ...report,
        clientId
      },
      queuedAt: new Date().toISOString(),
      retryCount: 0,
      status: 'PENDING'
    };

    // If effectively online, attempt direct upload
    if (this.getIsOnline()) {
      try {
        const created = await api.createIncident({
          ...report,
          clientId,
          syncedFromOffline: false
        });
        
        this.addLog({
          id: `log_${Date.now()}`,
          timestamp: new Date().toISOString(),
          count: 1,
          status: 'SUCCESS',
          message: `Direct incident transmission succeeded for ${report.locationName} (${report.incidentType})`
        });

        return { syncedImmediately: true, queuedOffline: false, incident: created };
      } catch (err) {
        console.warn('Direct upload failed, falling back to offline queue:', err);
        queuedItem.lastError = 'Direct network upload timeout';
      }
    }

    // Otherwise, push to offline queue
    this.queue.unshift(queuedItem);
    this.saveToStorage();
    this.notify();
    return { syncedImmediately: false, queuedOffline: true, queuedItem };
  }

  public async autoSync(): Promise<{ success: boolean; syncedCount: number }> {
    if (this.queue.length === 0 || this.isSyncing || !this.getIsOnline()) {
      return { success: true, syncedCount: 0 };
    }

    this.isSyncing = true;
    this.notify();

    try {
      const pendingItems = this.queue.filter(item => item.status !== 'SYNCED');
      if (pendingItems.length === 0) {
        this.isSyncing = false;
        this.notify();
        return { success: true, syncedCount: 0 };
      }

      const payload = pendingItems.map(item => ({
        ...item.data,
        syncedFromOffline: true
      }));

      const res = await api.syncOfflineBatch(payload);
      if (res.success) {
        const syncedCount = res.syncedCount || pendingItems.length;
        this.queue = [];
        this.saveToStorage();
        this.lastSyncTime = new Date().toISOString();
        
        this.addLog({
          id: `log_${Date.now()}`,
          timestamp: this.lastSyncTime,
          count: syncedCount,
          status: 'SUCCESS',
          message: `Synchronized ${syncedCount} pending field reports with central command`
        });

        this.isSyncing = false;
        this.notify();
        return { success: true, syncedCount };
      }
    } catch (err: any) {
      console.error('Batch offline sync failed:', err);
      this.addLog({
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        count: this.queue.length,
        status: 'FAILED',
        message: `Sync failed: ${err?.message || 'Server unreachable'}`
      });
      // Increment retries
      this.queue = this.queue.map(q => ({
        ...q,
        retryCount: q.retryCount + 1,
        lastError: err?.message || 'Connection error',
        status: 'FAILED'
      }));
      this.saveToStorage();
    } finally {
      this.isSyncing = false;
      this.notify();
    }

    return { success: false, syncedCount: 0 };
  }

  public async sync(): Promise<number> {
    const res = await this.autoSync();
    return res.syncedCount;
  }

  public removeItem(id: string) {
    this.queue = this.queue.filter(item => item.id !== id);
    this.saveToStorage();
    this.notify();
  }

  public clearQueue() {
    this.queue = [];
    this.saveToStorage();
    this.notify();
  }

  private addLog(entry: SyncLogEntry) {
    this.syncLogs.unshift(entry);
    this.saveLogsToStorage();
  }
}

export const offlineQueue = new OfflineQueueManager();
