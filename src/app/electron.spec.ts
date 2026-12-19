import { TestBed } from '@angular/core/testing';

import { Electron } from './electron';

describe('Electron', () => {
  let service: Electron;

  beforeEach(() => {
    (window as any).electronAPI = {
      getMinecraftVersions: vi.fn(),
      startBot: vi.fn(),
      stopBot: vi.fn(),
      startFishing: vi.fn(),
      stopFishing: vi.fn(),
      stopCurrentTask: vi.fn(),
      setCurrentTask: vi.fn(),
      followPlayer: vi.fn(),
      stopFollowing: vi.fn(),
      getBotSettings: vi.fn(),
      getActionSettings: vi.fn(),
      saveBotSettings: vi.fn(),
      saveActionSettings: vi.fn(),
      botSkinData: vi.fn(),
      log: vi.fn(),
      initLoot: vi.fn(),
      showError: vi.fn(),
      getBotCommands: vi.fn(),
      findWater: vi.fn(),
      depositLoot: vi.fn(),
      dropLoot: vi.fn(),
      showHelp: vi.fn(),
      exit: vi.fn(),
      sendMinecraftChatMessage: vi.fn(),
      openExternal: vi.fn(),
      getAboutData: vi.fn(),
      setNotifications: vi.fn(),
      minimize: vi.fn(),
    };

    TestBed.configureTestingModule({});
    service = TestBed.inject(Electron);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call the matching ipc functions', async () => {
    await service.getAboutData();
    expect((window as any).electronAPI.getAboutData).toHaveBeenCalled();

    await service.minimize();
    expect((window as any).electronAPI.minimize).toHaveBeenCalled();

    await service.sendChatMessage('hello');
    expect((window as any).electronAPI.sendMinecraftChatMessage).toHaveBeenCalledWith('hello');
  });
});
