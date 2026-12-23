import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';

/**
 * The wallet API contract.
 *
 * Every figure a wallet screen shows comes from here; no component computes a
 * balance, a fee or an eligibility rule of its own. Where the backend does not
 * expose something yet it is listed in docs/backend-requirements.md rather
 * than invented in the frontend.
 */

/** How much a merchant holds, and when the rest of it becomes usable. */
export interface WalletBalance {
  currency: string;
  /** Everything the wallet holds, settled or not. */
  total: number;
  /** Delivered but not yet settled by the carrier — money on the way. */
  pending: number;
  /** Settled and withdrawable today. */
  available: number;
}



/** One line of the wallet ledger. */
export interface UninvoicedEntry {
  id: string;
  /** ISO timestamp. */
  created_at: string;
  /**
   * Backend enum code, translated by the UI: `order_payout`, `withdrawal`,
   * `shipping_fee`, `return_shipping`, `opening_balance`.
   */
  type: string;
  /** Signed: positive into the wallet, negative out of it. */
  cost: string;
  /** Order code, invoice number or withdrawal code — whatever it belongs to. */
  reference: string;
  /** `order`, `invoice`, `withdrawal`, or empty. */
  reference_type: string;
}

export interface UninvoicedPage {
  page: number;
  limit: number;
  total: number;
  data: UninvoicedEntry[];
}
export interface InvoicesPage {
  page: number;
  limit: number;
  total: number;
  data: [];
}
/** Whether an invoice was collected, how, and its reference number. */
export interface InvoiceCollectionSummary {
  collected: boolean;
  /** `cash`, `bank_transfer`, `cheque`, `balance`, `e_wallet` or `instapay`. */
  method?: string;
  /** Receipt, transfer, cheque, withdrawal request or InstaPay reference number. */
  reference?: string;
  collected_at?: string;
  has_document?: boolean;
}
export interface InvoiceEntry{
  id: string;
  date: string;
  status: string;
  amount: number;
  invoice_number: string;
  collection?: InvoiceCollectionSummary;
}
export interface InvoiceDetails{
  status:number,
  data:{
    id: string;
    date: string;
    status: string;
    amount: number;
    invoice_number: string;
  items:InvoiceItem[];
  additional_charges:InvoiceAdditionalsItem[];
  collection?: InvoiceCollectionSummary;
  }
}
export interface InvoiceItem{
  id: string;
  service_name: string;
  cost: number;
  reference: string;
  reference_type:string;
}
export interface InvoiceAdditionalsItem{
  id: string;
  description: string;
  note: string;
  cost: number;

}
export interface InvoiceQuery {
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
}

export interface UninvoicedQuery {
  from?: string;
  to?: string;
  /** One of the ledger type codes, or absent for every type. */
  type?: string;
  page?: number;
  limit?: number;
}


/** One line of the wallet ledger. */
export interface LedgerEntry {
  id: string;
  /** ISO timestamp. */
  date: string;
  /**
   * Backend enum code, translated by the UI: `order_payout`, `withdrawal`,
   * `shipping_fee`, `return_shipping`, `opening_balance`.
   */
  type: string;
  /** Signed: positive into the wallet, negative out of it. */
  amount: number;
  /** Running balance after this entry, so the ledger can be reconciled. */
  balance: number;
  /** Order code, invoice number or withdrawal code — whatever it belongs to. */
  reference: string;
  /** `order`, `invoice`, `withdrawal`, or empty. */
  reference_type: string;
}

export interface LedgerPage {
  pagination: {
        current_page: 1,
        total_pages: 1,
        per_page: 15,
        total_items: 3
    },
  data: LedgerEntry[];
}

export interface LedgerQuery {
  from?: string;
  to?: string;
  /** One of the ledger type codes, or absent for every type. */
  type?: string;
  page?: number;
  limit?: number;
}

/** A place the merchant can be paid. */
export interface PaymentMethod {
  id: string;
  /** `bank_account`, `vodafone_cash`, `instapay` or `cash`. */
  type: string;
  /** Account holder, wallet owner, IPA address, or the branch for cash. */
  label: string;
  /**
   * The last few characters only. A full account number has no business being
   * on screen, and the merchant only needs enough to tell two accounts apart.
   */
  masked_identifier: string;
  /** Type-specific extras: bank name, branch, address. */
  details: Record<string, string>;
  is_default: boolean;
  /** `active`, `pending_verification` or `disabled`. */
  status: string;
  created_at: string;
}

/** A dynamic field definition returned by the financial/method endpoint. */
export interface MethodFieldOption {
  name: string | number;
  value: string;
  key?: string;
}

export interface MethodField {
  key: string;
  name: string;
  rule?: string | string[];
  type: string;
  regex?: string | null;
  values?: MethodFieldOption[] | null;
  required?: boolean;
}

export interface WithdrawalMethodConfig {
  id: number;
  name: string;
  icon: string;
  minimum_request?: number;
  fields: MethodField[];
}

/** A Drivoo branch a cash collection can be assigned to. */
export interface CashBranch {
  id: string;
  label: string;
  address: string;
  hours: string;
}

/** The business rules a withdrawal has to satisfy. */
export interface WithdrawalRules {
  minimum_amount: number;
  /** Null means no ceiling beyond the available balance. */
  maximum_amount: number | null;
  /** Flat transfer fee, keyed by payment method type. */
  fees: Record<string, number>;
  allow_concurrent_requests: boolean;
  /** Days of the week transfers go out. 0 is Sunday. */
  transfer_days: number[];
  /** Working days until the money lands, once approved. */
  expected_days: number;
}

/**
 * Whether a request can be opened, and if not, why.
 *
 * The reason is a code rather than a sentence, so the screen can translate it
 * and offer the way out — the old screen said "you can't request a money" and
 * left the merchant to guess.
 */
export interface WithdrawalEligibility {
  can_request: boolean;
  /** `request_in_progress`, `below_minimum`, `no_payment_method`, or null. */
  reason: string | null;
  /** The figures the reason's message needs, so no number is baked into a string. */
  context: Record<string, string | number>;
  available: number;
  next_transfer_date: string;
}

export interface WithdrawalOptions {
  rules: WithdrawalRules;
  eligibility: WithdrawalEligibility;
}

/** One stage a request has reached. */
export interface WithdrawalStage {
  /** `submitted`, `under_review`, `transferring`, `completed`. */
  stage: string;
  at: string;
}

export interface WithdrawalRequest {
  id: string;
  code: string;
  amount: number;
  fee: number;
  /** What actually lands, after the transfer fee. */
  net_amount: number;
  /** `submitted`, `under_review`, `transferring`, `completed`, `rejected`. */
  status: string;
  method: Pick<PaymentMethod, 'id' | 'type' | 'label' | 'masked_identifier'>;
  created_at: string;
  /** The stages reached so far, so the screen shows progress, not one pill. */
  timeline: WithdrawalStage[];
  expected_at?: string;
  rejection_reason?: string;
}

export interface WithdrawalsPage {
  page: number;
  limit: number;
  total: number;
  data: WithdrawalRequest[];
}

@Injectable({ providedIn: 'root' })
export class WalletService extends BaseService {
  private http = inject(HttpClient);

  getBalance(): Observable<WalletBalance> {
    return this.http.get<WalletBalance>(`${this.baseUrl}financial/balance`);
  }

  getLedger(query: LedgerQuery = {}): Observable<LedgerPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<LedgerPage>(`${this.baseUrl}financial/ledger`, { params });
  }

  getUninvoiced(query: UninvoicedQuery = {}): Observable<UninvoicedPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<UninvoicedPage>(`${this.baseUrl}financial/uninvoiced`, { params });
  }
  getInvoices(query: InvoiceQuery = {}): Observable<InvoicesPage> {
    let params = new HttpParams();
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        params = params.set(key, String(value));
      }
    }
    return this.http.get<InvoicesPage>(`${this.baseUrl}financial/invoices/list`, { params });
  }
  getInvoice(id: string): Observable<InvoiceDetails> {
    return this.http.get<InvoiceDetails>(`${this.baseUrl}financial/invoices/details/${id}`);
  }
  /** The collection document (image or PDF) of one of the user's invoices. */
  getInvoiceCollectionDocument(id: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}financial/invoices/collection-document/${id}`, { responseType: 'blob' });
  }
  getPaymentMethods(): Observable<{ data: PaymentMethod[] }> {
    return this.http.get<{ data: PaymentMethod[] }>(`${this.baseUrl}financial/payment-methods`);
  }

  getCashBranches(): Observable<{ data: CashBranch[] }> {
    return this.http.get<{ data: CashBranch[] }>(`${this.baseUrl}financial/cash-branches`);
  }

  getFinanceMethods(): Observable<{ data: WithdrawalMethodConfig[] }> {
    return this.http.get<{ data: WithdrawalMethodConfig[] }>(`${this.baseUrl}financial/method`);
  }

  addPaymentMethod(payload: Record<string, unknown>): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}financial/create/method`, payload);
  }

  deletePaymentMethod(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}financial/payment-methods/${id}`);
  }

  setDefaultPaymentMethod(id: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(
      `${this.baseUrl}financial/payment-methods/${id}/default`,
      {}
    );
  }

  getWithdrawals(): Observable<WithdrawalsPage> {
    return this.http.get<WithdrawalsPage>(`${this.baseUrl}financial/withdrawals`);
  }

  /** Rules and eligibility together — the screen needs both to offer the form. */
  getWithdrawalOptions(): Observable<WithdrawalOptions> {
    return this.http.get<WithdrawalOptions>(`${this.baseUrl}financial/withdrawal-options`);
  }

  requestWithdrawal(payload: {
    amount: number;
    payment_method_id: string;
  }): Observable<{ message: string; code: string }> {
    return this.http.post<{ message: string; code: string }>(
      `${this.baseUrl}financial/withdrawals`,
      payload
    );
  }
}
