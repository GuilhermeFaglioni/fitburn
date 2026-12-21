import type { ReactNode } from "react";

/**
 * Item de aula da Agenda e do Histórico (#156, D-038; `.class-item` da proposta): bloco do horário à esquerda,
 * nome e professor no meio e a situação (selo) à direita. Quando há `onClick` o item inteiro é um botão (abre o
 * detalhe da aula, alvo de toque de 44px ou mais); sem ele, é um bloco só de leitura.
 */
export function ClassItem({
  time,
  caption,
  title,
  subtitle,
  booked = false,
  end,
  onClick,
}: {
  /** Horário de início, ex.: "18h00". */
  time: string;
  /** Linha pequena sob o horário: duração ("60 min") ou o dia ("Hoje", "03/11"). */
  caption: string;
  title: string;
  /** Ex.: "Prof. Rafael". */
  subtitle?: string;
  /** A pessoa já tem reserva nesta aula: borda de marca (o selo "Reservada" é quem diz, não a cor). */
  booked?: boolean;
  /** Selo(s) e texto de situação, alinhados à direita. */
  end: ReactNode;
  onClick?: () => void;
}) {
  const className = `fb-agenda-item${onClick ? " fb-agenda-item--link" : ""}${booked ? " fb-agenda-item--booked" : ""}`;
  const body = (
    <>
      <span className="fb-agenda-item__time">
        {time}
        <small>{caption}</small>
      </span>
      <span className="fb-agenda-item__meta">
        <b>{title}</b>
        {subtitle && <span>{subtitle}</span>}
      </span>
      <span className="fb-agenda-item__end">{end}</span>
    </>
  );
  if (onClick) {
    return (
      <button type="button" className={className} onClick={onClick}>
        {body}
      </button>
    );
  }
  return <div className={className}>{body}</div>;
}
