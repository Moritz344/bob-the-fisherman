import { Component, EventEmitter,Output,inject } from '@angular/core';
import { Electron } from '../../electron';
import { SettingsService } from '../../settings-service';

@Component({
  selector: 'app-menu',
  imports: [],
  templateUrl: './menu.html',
  styleUrl: './menu.css',
})
export class Menu {
  @Output() close = new EventEmitter<void>();

  private electron = inject(Electron);
  private settings = inject(SettingsService);

  constructor() {}

  onAbout() {
    this.settings.openAbout();
    this.close.emit()
  }

  onExitProgram() {
    this.electron.exit();
  }

}
