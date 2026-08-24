import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  inject,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { PermissionService } from './permission.service';

/**
 * Structural directive that shows content if user has ANY of the specified permissions.
 *
 * @example
 * ```html
 * <div *hasAnyPermission="['iam:users:update', 'iam:users:delete']">
 *   Manage Users
 * </div>
 *
 * <div *hasAnyPermission="['iam:users:update']; else noAccess">
 *   Edit
 * </div>
 * <ng-template #noAccess><span>No access</span></ng-template>
 * ```
 */
@Directive({
  selector: '[hasAnyPermission]',
  standalone: true,
})
export class HasAnyPermissionDirective implements OnInit {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissionService = inject(PermissionService);
  private readonly destroyRef = inject(DestroyRef);

  private permissions: string[] = [];
  private elseTemplateRef: TemplateRef<unknown> | null = null;
  private hasView = false;
  private hasElseView = false;

  @Input()
  set hasAnyPermission(permissions: string[]) {
    this.permissions = permissions || [];
    this.updateView();
  }

  @Input()
  set hasAnyPermissionElse(templateRef: TemplateRef<unknown> | null) {
    this.elseTemplateRef = templateRef;
    this.updateView();
  }

  ngOnInit(): void {
    this.permissionService.permissions$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateView());
  }

  private updateView(): void {
    const hasAccess = this.permissionService.hasAnyPermission(this.permissions);

    if (hasAccess && !this.hasView) {
      this.viewContainer.clear();
      this.viewContainer.createEmbeddedView(this.templateRef);
      this.hasView = true;
      this.hasElseView = false;
    } else if (!hasAccess && !this.hasElseView) {
      this.viewContainer.clear();
      this.hasView = false;
      if (this.elseTemplateRef) {
        this.viewContainer.createEmbeddedView(this.elseTemplateRef);
        this.hasElseView = true;
      } else {
        this.hasElseView = false;
      }
    }
  }
}
