import { Component,inject,OnInit,signal } from '@angular/core';
import { Topbar } from '../topbar/topbar';
import { AppState } from '../app-state';
import { Electron } from '../electron';
import { SettingsService } from '../settings-service';
import { NgOptimizedImage } from '@angular/common';
import { LogMessage } from '../app-state';

@Component({
  selector: 'app-loot',
  imports: [Topbar,NgOptimizedImage],
  templateUrl: './loot.html',
  styleUrl: './loot.css',
})
export class Loot implements OnInit {
  public state = inject(AppState);
  public electron = inject(Electron);
  public settings = inject(SettingsService);
  public items = this.state.loot;
  public started = this.state.started;

  constructor() {
  }

  async onDrop(item: LogMessage) {
    if (item.name) {
      this.state.loot.set(this.state.loot().filter((x: LogMessage) => x != item));
      await this.electron.dropLoot(item.name);
    }
  }



  async ngOnInit() {
    await this.settings.initLootItems();
  }

}
