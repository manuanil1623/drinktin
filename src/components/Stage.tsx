import React from "react";

interface StageProps {
  id?: string;
  heightVh: number;
  back?: React.ReactNode;
  front?: React.ReactNode;
  className?: string;
  sectionRef?: React.RefObject<HTMLElement | null>;
}

export function Stage({
  id,
  heightVh,
  back,
  front,
  className = "",
  sectionRef,
}: StageProps) {
  return (
    <section
      id={id}
      ref={sectionRef}
      className={`stage-section ${className}`}
      style={{ height: `${heightVh}vh` }}
    >
      <div className="stage-sticky">
        {back && <div className="stage-back">{back}</div>}
        {front && <div className="stage-front">{front}</div>}
      </div>
    </section>
  );
}
