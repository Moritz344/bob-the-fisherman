import { Component,signal,OnInit,inject } from '@angular/core';
import { Router } from '@angular/router';
import { AppState } from '../app-state';
import { Electron } from '../electron';
import { SettingsService } from '../settings-service';
import { Menu } from './menu/menu';


@Component({
  selector: 'app-topbar',
  imports: [Menu],
  templateUrl: './topbar.html',
  styleUrl: './topbar.css',
})
export class Topbar implements OnInit {
  router = inject(Router);
  state = inject(AppState);
  electron = inject(Electron);
  settings = inject(SettingsService);
  public currentSelectedTab = this.state.currentTab;
  public menuSelected = signal<boolean>(false);

  constructor() {}

  ngOnInit(): void {
  }

  async onMinimize() {
    await this.electron.minimize();
  }

  onMenu() {
    this.menuSelected.update(x => !x);
  }

  onClose() {
    this.electron.exit();
  }

  onTab(tab: string) {
    this.currentSelectedTab.set(tab);
    this.settings.goto(tab);
  }


}
