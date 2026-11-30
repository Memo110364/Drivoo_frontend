import { Injectable } from '@angular/core';
import {
  CanActivate,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  Router,
} from '@angular/router';
import { AuthService } from './services/auth.service';
import { Observable } from 'rxjs';
@Injectable({
  providedIn: 'root',
})
export class AuthGuard implements CanActivate {
  constructor(private routes: Router, private authService: AuthService) {}

  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot
  ): boolean {
    if (this.authService.getAccessToken() != null) {
      return true;
    } else {
      // Come back here after signing in (e.g. a link opened from an integration).
      this.routes.navigate(['/authentication/login'], { queryParams: { returnUrl: state.url } });
      return false;
    }
  }
}
