import { Component, inject, OnInit, output, signal } from '@angular/core';
import { AppState } from '../app-state';
import { Electron } from '../electron';

@Component({
  selector: 'app-about',
  imports: [],
  templateUrl: './about.html',
  styleUrl: './about.css',
})
export class About implements OnInit {
  public state = inject(AppState);
  public electron = inject(Electron);

  aboutData = signal<any>({});
  close = output<void>();

  constructor() {
    this.initData();
  }

  ngOnInit(): void {}

  async initData() {
    const data: any = await this.electron.getAboutData();
    this.aboutData.set(data);
  }

  onClose() {
    this.state.showAboutDialog.set(false);
    this.close.emit();
  }
}
