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
 * Structural directive that shows content only if user has the specified permission.
 *
 * @example
 * ```html
 * <button *hasPermission="'iam:users:create'">Create User</button>
 *
 * <div *hasPermission="'iam:users:create'; else noAccess">
 *   <button>Create User</button>
 * </div>
 * <ng-template #noAccess><span>No access</span></ng-template>
 * ```
 */
@Directive({
  selector: '[hasPermission]',
  standalone: true,
})
export class HasPermissionDirective implements OnInit {
  private readonly templateRef = inject(TemplateRef<unknown>);
  private readonly viewContainer = inject(ViewContainerRef);
  private readonly permissionService = inject(PermissionService);
  private readonly destroyRef = inject(DestroyRef);

  private permission = '';
  private elseTemplateRef: TemplateRef<unknown> | null = null;
  private hasView = false;
  private hasElseView = false;

  @Input()
  set hasPermission(permission: string) {
    this.permission = permission;
    this.updateView();
  }

  @Input()
  set hasPermissionElse(templateRef: TemplateRef<unknown> | null) {
    this.elseTemplateRef = templateRef;
    this.updateView();
  }

  ngOnInit(): void {
    this.permissionService.permissions$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.updateView());
  }

  private updateView(): void {
    const hasAccess = this.permissionService.hasPermission(this.permission);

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
