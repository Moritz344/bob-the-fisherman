import { Injectable,inject } from '@angular/core';
import { AppState } from './app-state';

@Injectable({
  providedIn: 'root',
})
export class Electron {
  public state = inject(AppState)

  async getMinecraftVersions() {
    return await (window as any).electronAPI.getMinecraftVersions();
  }

  async startBot(host: string, port: number, version: string, auth: string, username: string) {
    return await (window as any).electronAPI.startBot(host, port, version, auth, username);
  }

  async stopBot() {
    return await (window as any).electronAPI.stopBot();
  }

  async startFishing() {
    return await (window as any).electronAPI.startFishing();
  }

  async stopFishing() {
    return await (window as any).electronAPI.stopFishing();
  }

  async stopCurrentTask(task: string) {
    return await (window as any).electronAPI.stopCurrentTask(task);
  }

  async setCurrentTask(task: string) {
    this.state.currentTask.set(task);
    return await (window as any).electronAPI.setCurrentTask(task);
  }

  async followPlayer(name: string) {
    return await (window as any).electronAPI.followPlayer(name);
  }

  async stopFollowing() {
    return await (window as any).electronAPI.stopFollowing();
  }

  async getBotSettings() {
    return await (window as any).electronAPI.getBotSettings();
  }

  async getBotActionSettings() {
    return await (window as any).electronAPI.getActionSettings();
  }

  async saveBotSettings(data: any) {
    return await (window as any).electronAPI.saveBotSettings(data);
  }

  async saveBotActionSettings(data: any) {
    return await (window as any).electronAPI.saveActionSettings(data);
  }

  async botSkinData(callback: (data: any) => void) {
    return (window as any).electronAPI.botSkinData(callback);
  }

  onLog(callback: (entry: any) => void) {
    return (window as any).electronAPI.log(callback);
  }

  async initLoot() {
    return await (window as any).electronAPI.initLoot();
  }

  async showError(title: string, msg: string) {
    return await (window as any).electronAPI.showError(title, msg);
  }

  async getBotCommands() {
    return await (window as any).electronAPI.getBotCommands();
  }

  async findWater() {
    return await (window as any).electronAPI.findWater();
  }

  async depositLoot() {
    return await (window as any).electronAPI.depositLoot();
  }

  async dropLoot(name: string) {
    return await (window as any).electronAPI.dropLoot(name);
  }

  async showHelp() {
    return await (window as any).electronAPI.showHelp();
  }

  async exit() {
    return await (window as any).electronAPI.exit();
  }

  async sendChatMessage(message: string) {
    return await (window as any).electronAPI.sendMinecraftChatMessage(message);
  }

  async openExternal(url: string) {
    return await (window as any).electronAPI.openExternal(url);
  }

  async getAboutData() {
    return await (window as any).electronAPI.getAboutData();
  }

  async setNotifications(state: boolean) {
    return await (window as any).electronAPI.setNotifications(state);
  }

  async minimize() {
    return await (window as any).electronAPI.minimize();
  }
}
