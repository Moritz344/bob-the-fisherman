import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppState, LogMessage } from './app-state';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  public router = inject(Router);
  public state = inject(AppState);

  constructor() {
    this.initGameLogs();
    this.initBotSkinData();
    if (this.state.started() == false) {
      this.stopBot();
    }
  }

  getLogTime() {
    const date = new Date();
    return date.getHours().toString().padStart(2, "0") + ":" + date.getMinutes().toString().padStart(2, "0") + ":" + date.getSeconds().toString().padStart(2, "0");
  }

  async startFishing() {
    return await (window as any).electronAPI.startFishing();
  }

  async exit() {
    return await (window as any).electronAPI.exit();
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

  async sendMinecraftChatMessage(message: string) {
    return await (window as any).electronAPI.sendMinecraftChatMessage(message);
  }

  async stopFollowingPlayer() {
    return await (window as any).electronAPI.stopFollowing();
  }

  async openExternal(link: string) {
    return await (window as any).electronAPI.openExternal(link);
  }

  async dropLoot(itemName: string) {
    this.state.loot.update((list: LogMessage[]) => list.filter((item: LogMessage) => item.name !== itemName));
    return await (window as any).electronAPI.dropLoot(itemName);
  }

  async showHelp() {
    return await (window as any).electronAPI.showHelp();
  }

  async findWater() {
    return await (window as any).electronAPI.findWater();
  }

  async depositLoot() {
    return await (window as any).electronAPI.depositLoot();
  }

  async getBotCommands() {
    return await (window as any).electronAPI.getBotCommands();
  }

  async initLootItems() {
    this.state.lootIsLoading.set(true);
    const items = await (window as any).electronAPI.initLoot();
    const unique_items: any = [];
    items.forEach((x: any) => {
      const exists = unique_items.find((b: any) => b.name == x.name);
      if (exists) {
        const index = unique_items.indexOf(exists);
        unique_items[index].count = exists.count + x.count;
      } else {
        unique_items.push(x);
      }
    })
    this.state.loot.set(unique_items);
    this.state.lootIsLoading.set(false);
  }

  async getItemImage(name: string) {
    const url = "https://atlas.playcdu.co/search/first/minecraft/" + name;
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json"
        }
      })
      return response.url;

    } catch (err) {
      console.log("Error getting img for item", err);
      return "";
    }
  }

  async saveSettings(data: any) {
    this.state.settingsSelected.set(data);
    console.log(this.state.settingsSelected());
    return await (window as any).electronAPI.saveBotSettings(data);
  }

  public getSettings() {
    return this.state.settingsSelected();
  }

  public setStarted(value: boolean) {
    console.log("started value", value);
    this.state.started.set(value);
  }

  public getStarted() {
    return this.state.started();
  }

  async getLastBotActionSettings() {
    return await (window as any).electronAPI.getActionSettings();
  }

  async getLastBotSettings() {
    return await (window as any).electronAPI.getBotSettings();
  }

  async getVersions() {
    return await (window as any).electronAPI.getMinecraftVersions();
  }

  async startBot(data: { host: string, port: number, version: string, auth: string, username: string }) {
    return await (window as any).electronAPI.startBot(data.host, data.port, data.version, data.auth, data.username);
  }

  async stopBot() {
    return await (window as any).electronAPI.stopBot();
  }

  async minimizeWindow() {
    return await (window as any).electronAPI.minimize();
  }

  public getCurrentLogs() {
    return this.state.logs();
  }

  public showFormsError(msg: string) {
    (window as any).electronAPI.showError("Forms Error", msg);
  }

  async openAbout() {
    this.state.showAboutDialog.set(true);
  }

  async getAboutData() {
    return (window as any).electronAPI.getAboutData();
  }

  async updateLootLog(entry: LogMessage) {
    const itemAlreadyExists = this.state.loot().find((x: any) => x.name == entry.name);
    if (!itemAlreadyExists) {
      entry.img = await this.getItemImage(entry.name || "");
    }
    this.state.loot.update((list: any) => {
      if (itemAlreadyExists) {
        return list.map((x: any) => x.name == entry.name ? { ...x, count: (x.count || 0) + 1 } : x);
      }
      return [...list, entry];
    });
  }

  async initBotSkinData() {
    (window as any).electronAPI.botSkinData((data: { texture: string, username: string }) => {
      if (this.state.settingsSelected().auth == "offline") {
        this.state.skinData.set({ texture: "404.png", username: data.username });
        return;
      }
      this.state.skinData.set(data);
    })
  }

  private async initGameLogs() {
    (window as any).electronAPI.log(async (entry: LogMessage) => {
      if (entry.level == "loot") {
        this.updateLootLog(entry);
      } else if (entry.level == "error") {
        this.stopCurrentTask(this.state.currentTask());
        this.state.started.set(false);
        this.stopBot();
      } else if (entry.level == "warn") {
        this.stopCurrentTask(this.state.currentTask())
        this.setCurrentTask("Nothing");
      } else if (entry.level == "info") {
        if (entry.msg.startsWith("Bot spawned") && !this.state.started()) {
          this.state.started.set(true);
          if (this.state.currentTask() != "Fishing") {
            this.setCurrentTask("Nothing");
          }
        }
      }
      this.state.logs.update((list: LogMessage[]) => [...list, entry]);
    });
  }

  public goto(route: string) {
    this.router.navigate([route]);
  }
}
