import { Component, inject, OnInit, output, signal } from '@angular/core';
import { AppState } from '../app-state';
import { SettingsService } from '../settings-service';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  public state = inject(AppState);
  public settings = inject(SettingsService);

  aboutData = signal<any>({});
  close = output<void>();

  constructor() {
    this.initData();
  }

  ngOnInit(): void {}

  async initData() {
    const data: any = await this.settings.getAboutData();
    this.aboutData.set(data);
  }

  onClose() {
    this.state.showAboutDialog.set(false);
    this.close.emit();
  }
}
