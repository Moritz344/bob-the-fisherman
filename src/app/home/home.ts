import { Component,OnInit,signal,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ChatLog } from '../chat-log/chat-log';
import { Topbar } from '../topbar/topbar';
import { AppState } from '../app-state';
import { Electron } from '../electron';
import { SettingsService } from '../settings-service';


@Component({
  selector: 'app-home',
  imports: [ChatLog,Topbar,CommonModule,FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home implements OnInit {
  public settings = inject(SettingsService);
  public state = inject(AppState);
  public electron = inject(Electron);

  public started = this.state.started;
  public currentSelected = this.state.settingsSelected;
  public versionData = signal([]);

  public isFishing = signal<boolean>(false);
  public isFollowingPlayer = signal<boolean>(false);
  public isLookingForWater = signal<boolean>(false);

  public currentBotTask = this.state.currentTask;
  public logs = this.state.logs;

  public botSkinData = this.state.skinData;

  constructor() {
    this.initBotSettings();
  }


  async initBotSettings() {
    const settings = await this.electron.getBotSettings();
    if (settings) {
      this.currentSelected.set(settings);
    }
  }

  async onStart() {
    this.started.update( (x: boolean) => !x );
    if (this.started()) {
      const selected = this.currentSelected();
      await this.electron.startBot(selected.host, selected.port, selected.version, selected.auth, selected.username);
    } else {
      await this.electron.stopBot();
    }
  }

  ngOnInit(): void {
  }


}
