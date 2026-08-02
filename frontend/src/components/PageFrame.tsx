import { ReactNode } from "react";

interface PageFrameProps {
  status: string;
  children: ReactNode;
}

export default function PageFrame({ status, children }: PageFrameProps) {
  return (
    <div className="frame">
      <span className="frame__corner frame__corner--tl" aria-hidden="true" />
      <span className="frame__corner frame__corner--tr" aria-hidden="true" />
      <span className="frame__corner frame__corner--bl" aria-hidden="true" />
      <span className="frame__corner frame__corner--br" aria-hidden="true" />

      <div className="titleblock">
        <span className="titleblock__doc">House Valuation Report</span>
        <span className="titleblock__status">
          <span className="titleblock__dot" aria-hidden="true" />
          {status}
        </span>
      </div>

      <div className="frame__body">{children}</div>
    </div>
  );
}
