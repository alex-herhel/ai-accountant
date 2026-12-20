import Link from "next/link";
import { NO_INVOICES_MESSAGE } from "@/components/invoice-table.constants";
import type { InvoiceRowProps, InvoiceTableProps } from "@/components/invoice-table.types";
import { ROUTES } from "@/constants";
import { money } from "@/lib/money";

function InvoiceRow({ invoice }: InvoiceRowProps) {
  return (
    <tr>
      <td className="supplier">
        {invoice.supplier}
        <span className="muted">{invoice.currency}</span>
      </td>

      <td>
        <Link href={`${ROUTES.invoices}/${invoice.id}`}>{invoice.invoice_number}</Link>
      </td>

      <td>{invoice.issue_date}</td>

      <td>{money(invoice.total, invoice.currency)}</td>

      <td>
        <span className="status">Recorded</span>
      </td>
    </tr>
  );
}

export function InvoiceTable({ invoices, emptyMessage = NO_INVOICES_MESSAGE }: InvoiceTableProps) {
  if (invoices.length === 0) {
    return <div className="empty">{emptyMessage}</div>;
  }

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>Supplier</th>
            <th>Invoice</th>
            <th>Issue date</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {invoices.map((invoice) => (
            <InvoiceRow key={invoice.id} invoice={invoice} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
