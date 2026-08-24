import { Component, OnInit, OnDestroy, inject, Input } from '@angular/core';
import { RouterOutlet, Router, NavigationEnd } from '@angular/router';
import { filter, takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { LocationStrategy } from '@angular/common';
import { SilentLocationStrategy } from './silent-location-strategy';

@Component({
  selector: 'app-remote-dashboard-apbn-catalogue-entry',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './remote-entry.component.html',
  styleUrl: './remote-entry.component.css',
})
export class RemoteEntryComponent implements OnInit, OnDestroy {
  @Input('remote-name') remoteNameInput = '';
  @Input('base-path') basePathInput = '';
  private router = inject(Router);
  private location = inject(LocationStrategy) as SilentLocationStrategy;
  private destroy$ = new Subject<void>();
  private remoteName = '';
  private basePath = '';
  private isNavigatingFromShell = false;

  ngOnInit() {
    this.remoteName = this.remoteNameInput;

    if (!this.remoteName) {

      const segments = window.location.pathname.split('/').filter(Boolean);

      const basePathSeg = segments[0] || '';

      this.remoteName = 'remote' + basePathSeg

        .split('-')

        .map(seg => seg.charAt(0).toUpperCase() + seg.slice(1))

        .join('');

    }


    this.basePath = this.basePathInput;

    if (!this.basePath) {

      const segments = window.location.pathname.split('/').filter(Boolean);

      this.basePath = '/' + (segments[0] || '');

    }

    // 1. Listen to shell's navigate events (shell → remote)
    window.addEventListener(`${this.remoteName}:navigate`, (event: Event) => {
      const customEvent = event as CustomEvent<{ path: string }>;
      const targetPath = customEvent.detail.path;
      
      // Update internal location and trigger router navigation
      this.isNavigatingFromShell = true;
      this.location.simulatePopState(targetPath);
      this.router.navigateByUrl(targetPath).then(() => {
        this.isNavigatingFromShell = false;
      });
    });

    // 2. Listen to internal router changes (remote → shell)
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      takeUntil(this.destroy$),
    ).subscribe((event: NavigationEnd) => {
      // Only notify shell if navigation originated from within remote (not from shell)
      if (!this.isNavigatingFromShell) {
        const fullPath = this.basePath + event.url;
        
        // Notify shell to update browser URL
        window.dispatchEvent(
          new CustomEvent(`${this.remoteName}:internal-navigate`, {
            detail: { path: fullPath },
          }),
        );
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
