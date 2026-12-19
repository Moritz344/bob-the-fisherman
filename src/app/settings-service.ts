import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppState, LogMessage } from './app-state';
import { Electron } from './electron';

@Injectable({
  providedIn: 'root',
})
export class SettingsService {
  public router = inject(Router);
  public state = inject(AppState);
  public electron = inject(Electron);

  constructor() {
    this.initGameLogs();
    this.initBotSkinData();
  }

  getLogTime() {
    const date = new Date();
    return date.getHours().toString().padStart(2, "0") + ":" + date.getMinutes().toString().padStart(2, "0") + ":" + date.getSeconds().toString().padStart(2, "0");
  }

  async initLootItems() {
    this.state.lootIsLoading.set(true);
    const items = await this.electron.initLoot();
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
    return await this.electron.saveBotSettings(data);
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

  public getCurrentLogs() {
    return this.state.logs();
  }

  async openAbout() {
    this.state.showAboutDialog.set(true);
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
    this.electron.botSkinData((data: { texture: string, username: string }) => {
      if (this.state.settingsSelected().auth == "offline") {
        this.state.skinData.set({ texture: "404.png", username: data.username });
        return;
      }
      this.state.skinData.set(data);
    })
  }

  private async initGameLogs() {
    this.electron.onLog(async (entry: LogMessage) => {
      if (entry.level == "loot") {
        this.updateLootLog(entry);
      } else if (entry.level == "error") {
        await this.electron.stopCurrentTask(this.state.currentTask());
        this.state.started.set(false);
        await this.electron.stopBot();
      } else if (entry.level == "warn") {
        await this.electron.stopCurrentTask(this.state.currentTask())
        await this.electron.setCurrentTask("Nothing");
      } else if (entry.level == "info") {
        if (entry.msg.startsWith("Bot spawned") && !this.state.started()) {
          this.state.started.set(true);
          if (this.state.currentTask() != "Fishing") {
            await this.electron.setCurrentTask("Nothing");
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
