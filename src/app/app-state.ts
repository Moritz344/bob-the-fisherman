import { Injectable, signal, computed } from '@angular/core';
import { currentSelectedType } from './models/current.model';

export interface LogMessage {
  msg: string,
  level: 'info' | 'warn' | 'error' | 'loot' | 'chat',
  timestamp: string,

  // loot log
  img?: string | null,
  count?: number,
  name?: string,
  displayName?: string
}

export interface SkinData {
  username: string,
  texture: string
}

@Injectable({
  providedIn: 'root',
})
export class AppState {
  public started = signal<boolean>(false);
  public currentTab = signal<string>("");
  public currentTask = signal<string>("Nothing");
  public showAboutDialog = signal<boolean>(false);

  public logs = signal<LogMessage[]>([]);
  public error = computed(() => this.logs().filter((log: LogMessage) => log.level == 'error'));
  public loot = signal<LogMessage[]>([]);
  public lootIsLoading = signal<boolean>(false);
  public settingsSelected = signal<currentSelectedType>({
    username: "fishermanbob69",
    host: "localhost",
    version: "1.21.11",
    auth: "offline",
    port: 0,
    notifications: true,
    started: false
  });
  public skinData = signal<SkinData>({ username: "", texture: "" });
}
