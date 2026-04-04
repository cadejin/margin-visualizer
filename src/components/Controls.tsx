import type { SimulationParams } from '../hooks/useSimulation';

interface ControlsProps {
  params: SimulationParams;
  onChange: (params: SimulationParams) => void;
  minDate: string;
  maxDate: string;
  betaEqualPct: number | null;
}

function SliderWithInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  format?: (v: number) => string;
  suffix?: string;
}) {
  const display = format ? format(value) : String(value);
  return (
    <div className="slider-group">
      <div className="slider-header">
        <span className="slider-label">{label}</span>
        <div className="slider-input-wrap">
          <input
            type="number"
            className="mono slider-number"
            value={display}
            min={min}
            max={max}
            step={step}
            onChange={(e) => {
              const v = Number(e.target.value);
              if (!isNaN(v)) onChange(Math.min(max, Math.max(min, v)));
            }}
          />
          {suffix && <span className="slider-suffix">{suffix}</span>}
        </div>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}

export function Controls({ params, onChange, minDate, maxDate, betaEqualPct }: ControlsProps) {
  const set = <K extends keyof SimulationParams>(key: K, value: SimulationParams[K]) =>
    onChange({ ...params, [key]: value });

  const showVooWarning = params.startDate < '2010-09';

  return (
    <div className="controls">
      <h2>Parameters</h2>

      <label>
        Start
        <input
          type="month"
          value={params.startDate}
          min={minDate}
          max={params.endDate}
          onChange={(e) => set('startDate', e.target.value)}
        />
      </label>
      {showVooWarning && (
        <div className="warning">VOO launched Sep 2010 — data unavailable before then.</div>
      )}

      <label>
        End
        <input
          type="month"
          value={params.endDate}
          min={params.startDate}
          max={maxDate}
          onChange={(e) => set('endDate', e.target.value)}
        />
      </label>

      <SliderWithInput
        label="Capital"
        value={params.capital}
        min={1000}
        max={100000}
        step={1000}
        onChange={(v) => set('capital', v)}
        format={(v) => String(v)}
        suffix="$"
      />

      <SliderWithInput
        label="Borrow (% of equity)"
        value={params.borrowPct}
        min={0}
        max={100}
        step={1}
        onChange={(v) => set('borrowPct', v)}
        format={(v) => String(Math.round(v))}
        suffix="%"
      />

      <SliderWithInput
        label="Margin Rate"
        value={params.marginRate}
        min={1}
        max={15}
        step={0.01}
        onChange={(v) => set('marginRate', v)}
        format={(v) => v.toFixed(2)}
        suffix="%"
      />

      <SliderWithInput
        label="Risk-Free Rate"
        value={params.riskFreeRate}
        min={0}
        max={8}
        step={0.01}
        onChange={(v) => set('riskFreeRate', v)}
        format={(v) => v.toFixed(2)}
        suffix="%"
      />

      {betaEqualPct != null && (
        <div className="beta-callout">
          <div className="beta-callout-title">β-Equal Borrow</div>
          <div className="beta-callout-value mono">
            {(betaEqualPct * 100).toFixed(0)}%
          </div>
          <div className="beta-callout-desc">
            Borrow percentage that gives Margin+VOO the same beta exposure as QQQ.
          </div>
          <button
            onClick={() => set('borrowPct', Math.round(betaEqualPct * 100))}
          >
            Set
          </button>
        </div>
      )}
    </div>
  );
}
