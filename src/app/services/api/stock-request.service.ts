import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { BaseService } from './base.service';

export interface StockRequestItem {
  id?: number;
  sku: string;
  name?: string;
  option_name?: string;
  quantity: number;
  previous_stock?: number;
  current_stock?: number;
  unit_cost?: number;
  notes?: string;
}

export type StockRequestStatus = 'completed' | 'pending' | 'in_transit' | 'rejected' | 'draft';

/** Translation key for each status the UI knows; anything else falls back to the API's own label. */
export const STOCK_STATUS_KEYS: Record<string, string> = {
  completed: 'stock.status.completed',
  in_transit: 'stock.status.in_transit',
  pending: 'stock.status.pending',
  rejected: 'stock.status.rejected',
  draft: 'stock.status.draft',
};

export interface StockRequest {
  id: number;
  request_code: string;
  product_id: number;
  product_name: string;
  product_image?: string;
  depot_id?: number;
  depot_name: string;
  status: StockRequestStatus;
  status_label?: string;
  total_quantity: number;
  items_count: number;
  created_at: string;
  created_by?: string;
  received_at?: string;
  supplier_name?: string;
  notes?: string;
  items: StockRequestItem[];
}

@Injectable({
  providedIn: 'root'
})
export class StockRequestService extends BaseService {


  constructor(private http: HttpClient) {
    super();
  }

  getStockRequests(productId?: number | string): Observable<StockRequest[]> {
    const url = productId
      ? `${this.baseUrl}products/${productId}/stock-requests`
      : `${this.baseUrl}products/stock-requests`;

    return this.http.get<any>(url).pipe(
      map(res => {
        const list = res?.data || res || [];
        return Array.isArray(list) ? list : [];
      }),
      catchError(err => {
        console.warn('Backend API for stock-requests is not implemented yet, using mock data:', err);
        return of([]);
      })
    );
  }

  getStockRequestById(id: number | string): Observable<StockRequest | null> {
    const url = `${this.baseUrl}products/stock-requests/${id}`;
    return this.http.get<any>(url).pipe(
      map(res => res?.data || res || null),
      catchError(err => {
        console.warn('Backend API for stock-request details is not implemented yet, using mock data:', err);
        return of(null);
      })
    );
  }

  createStockRequest(payload: any): Observable<any> {
    const url = `${this.baseUrl}products/stock-requests/create`;
    return this.http.post<any>(url, payload);
  }

  

}

