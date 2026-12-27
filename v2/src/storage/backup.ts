import { validateArchiveRecord, validateBackupPayload } from './validation';
import type { JiuziqiDatabase } from './database';
import type { ArchiveRecord, BackupPayload } from './types';

const MAX_BACKUP_TEXT_LENGTH = 10_000_000;

export class BackupService {
  constructor(private readonly database: JiuziqiDatabase) {}

  async createArchive(id: string, name: string): Promise<ArchiveRecord> {
    if (!id.trim() || !name.trim()) throw new Error('Archive id and name are required');
    const backup = await this.database.exportBackup();
    const archive: ArchiveRecord = {
      id,
      name,
      createdAt: Date.now(),
      backup,
    };
    await this.database.put('archives', archive);
    return archive;
  }

  async listArchives(): Promise<ArchiveRecord[]> {
    const records = await this.database.getAll('archives');
    return records.sort((a, b) => b.createdAt - a.createdAt);
  }

  async deleteArchive(id: string): Promise<void> {
    await this.database.delete('archives', id);
  }

  async restoreArchive(id: string): Promise<void> {
    const archive = await this.database.get('archives', id);
    if (!archive) throw new Error('Archive does not exist');
    validateArchiveRecord(archive);
    await this.database.restoreBackup(archive.backup);
  }

  async exportText(): Promise<string> {
    return JSON.stringify(await this.database.exportBackup());
  }

  async importText(text: string): Promise<void> {
    if (typeof text !== 'string' || text.length === 0 || text.length > MAX_BACKUP_TEXT_LENGTH) {
      throw new Error('Backup text is empty or exceeds the allowed size');
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(text) as unknown;
    } catch {
      throw new Error('Backup is not valid JSON');
    }
    validateBackupPayload(parsed);
    await this.database.restoreBackup(parsed);
  }

  async exportPayload(): Promise<BackupPayload> {
    return this.database.exportBackup();
  }
}
