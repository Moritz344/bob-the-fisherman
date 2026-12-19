import { Component,signal,inject,OnInit } from '@angular/core';
import { AppState } from '../app-state';
import { Electron } from '../electron';
import { Topbar } from '../topbar/topbar';
import { SettingsService } from '../settings-service';
import { currentSelectedType,currentSelectedActionType } from '../models/current.model';
import {form, FormField, FormRoot,required} from '@angular/forms/signals';

@Component({
  selector: 'app-settings',
  imports: [Topbar,FormField,FormRoot],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class Settings implements OnInit{
  public settingsModel = signal<currentSelectedType>({
    port: 0,
    username: "demo",
    version: "1.21.11",
    auth: "offline",
    host: "localhost",
    notifications: true,
    started: false,
  })
  public settings = inject(SettingsService);
  public state = inject(AppState);
  public electron = inject(Electron);

  public currentSelectedAction = signal<currentSelectedActionType>({playerToFollow: "",waterMaxDistance: 10});

  public versionData = signal<string[]>([]);
  public formError = signal<boolean>(false);
  public saved = signal<boolean>(false);

  public settingsForm = form(this.settingsModel, (field) => {
    required(field.host, { message: 'Please enter a hostname!' });
    required(field.username, { message: 'Please enter a username!' });
  });

  constructor() {
  }

  ngOnInit(): void {
    this.initCurrentSelected();
    this.initVersions();
  }

  initCurrentSelected() {
    const generalSettings = this.state.settingsSelected();
    if (!generalSettings) {
      return;
    }
    this.settingsModel.set({
      host: generalSettings.host,
      auth: generalSettings.auth,
      version: generalSettings.version,
      username: generalSettings.username,
      port: generalSettings.port,
      notifications: generalSettings.notifications,
      started: this.state.started()
    });

  }

   async initVersions() {
    const data = await this.electron.getMinecraftVersions();
    this.versionData.set(data.reverse());
  }

  async saveBotGeneralSettings() {
    if (this.settingsForm().invalid()) {
      return;
    }
    if (this.settingsModel().port.toString() == "") {
      this.settingsModel().port = 0;
    }
    this.settingsModel().port = Number(this.settingsModel().port);


    this.saved.set(true);
    this.state.settingsSelected.set(this.settingsModel());
    await this.electron.saveBotSettings(this.settingsModel());
    await this.electron.setNotifications(this.settingsModel().notifications);
  }
}
