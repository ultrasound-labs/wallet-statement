import { PDFDownloadLink } from '@react-pdf/renderer';
import { StatementDocument } from '../pdf/StatementDocument';
import type { StatementData } from '../lib/types';

interface Props {
  statement: StatementData;
}

export default function StatementPreview({ statement }: Props) {
  const filename = `statement_${statement.accountLabel.replace(/\s+/g, '_')}_${statement.date}.pdf`;

  return (
    <div className="statement-export">
      <PDFDownloadLink
        document={<StatementDocument data={statement} />}
        fileName={filename}
        className="btn btn-export"
      >
        {({ loading }) =>
          loading ? 'Preparing PDF...' : 'Download PDF Statement'
        }
      </PDFDownloadLink>
    </div>
  );
}
