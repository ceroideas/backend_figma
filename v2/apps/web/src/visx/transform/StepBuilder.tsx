import React, { useState } from 'react';
import type { TransformStep, AggFn } from '@core/data';
import { STEP_TYPE_INFO, CATEGORY_LABELS, CATEGORY_ORDER, type StepTypeInfo } from './stepDescriptions';

const AGG_FNS: AggFn[] = ['sum', 'count', 'avg', 'min', 'max', 'median', 'first', 'last'];
const FILTER_OPS = ['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'in', 'notNull'] as const;
const WINDOW_FNS = ['cumsum', 'pctOfTotal', 'movingAvg', 'rank', 'normalize'] as const;
const FILL_METHODS = ['zero', 'interpolate', 'forward'] as const;

interface Props {
  columns: string[];
  onAdd: (step: TransformStep) => void;
  onCancel: () => void;
  tokens: Record<string, any>;
  initialStep?: TransformStep;
}

export function StepBuilder({ columns, onAdd, onCancel, tokens, initialStep }: Props) {
  const isEdit = !!initialStep;

  const [stepType, setStepType] = useState<string>(initialStep?.type ?? '');

  // groupBy: multi-key + multi-aggregation
  const [gbKeys, setGbKeys] = useState<string[]>(() => {
    if (initialStep?.type === 'groupBy') return initialStep.spec.keys;
    return columns.length > 0 ? [columns[0]] : [];
  });
  const [gbAggs, setGbAggs] = useState<Array<{ col: string; fn: AggFn }>>(() => {
    if (initialStep?.type === 'groupBy') {
      return Object.entries(initialStep.spec.aggregations).map(([col, fn]) => ({ col, fn: fn as AggFn }));
    }
    return columns.length > 1 ? [{ col: columns[1], fn: 'sum' as AggFn }] : [];
  });

  // sort: multi-criteria
  const [sortCriteria, setSortCriteria] = useState<Array<{ key: string; dir: 'asc' | 'desc' }>>(() => {
    if (initialStep?.type === 'sort') return initialStep.spec.map(s => ({ key: s.key, dir: s.direction }));
    return [{ key: columns[0] ?? '', dir: 'desc' }];
  });

  // filter: multi-condition
  const [filterConditions, setFilterConditions] = useState<Array<{ key: string; op: typeof FILTER_OPS[number]; value: string }>>(() => {
    if (initialStep?.type === 'filter') return initialStep.spec.map(s => ({ key: s.key, op: s.op, value: String(s.value ?? '') }));
    return [{ key: columns[0] ?? '', op: 'eq', value: '' }];
  });

  // topN
  const [topNKey, setTopNKey] = useState(initialStep?.type === 'topN' ? initialStep.spec.key : columns[0] ?? '');
  const [topNCount, setTopNCount] = useState(initialStep?.type === 'topN' ? initialStep.spec.n : 5);
  const [topNDir, setTopNDir] = useState<'top' | 'bottom'>(initialStep?.type === 'topN' ? initialStep.spec.direction : 'top');

  // pivot
  const [pivotRow, setPivotRow] = useState(initialStep?.type === 'pivot' ? initialStep.spec.rowKey : columns[0] ?? '');
  const [pivotCol, setPivotCol] = useState(initialStep?.type === 'pivot' ? initialStep.spec.colKey : columns[1] ?? '');
  const [pivotVal, setPivotVal] = useState(initialStep?.type === 'pivot' ? initialStep.spec.valueKey : columns[2] ?? columns[0] ?? '');

  // unpivot
  const [unpivotId, setUnpivotId] = useState(initialStep?.type === 'unpivot' ? initialStep.spec.idColumns[0] ?? '' : columns[0] ?? '');

  // window
  const [winKey, setWinKey] = useState(initialStep?.type === 'window' ? initialStep.spec[0]?.key ?? '' : columns[0] ?? '');
  const [winFn, setWinFn] = useState<typeof WINDOW_FNS[number]>(
    initialStep?.type === 'window' ? (initialStep.spec[0]?.fn ?? 'cumsum') as typeof WINDOW_FNS[number] : 'cumsum',
  );
  const [winOut, setWinOut] = useState(initialStep?.type === 'window' ? initialStep.spec[0]?.outputKey ?? '' : '');
  const [winPartition, setWinPartition] = useState(initialStep?.type === 'window' ? initialStep.spec[0]?.partitionBy ?? '' : '');
  const [winSize, setWinSize] = useState(initialStep?.type === 'window' ? initialStep.spec[0]?.windowSize ?? 3 : 3);

  // bin
  const [binKey, setBinKey] = useState(initialStep?.type === 'bin' ? initialStep.spec.key : columns[0] ?? '');
  const [binCount, setBinCount] = useState(initialStep?.type === 'bin' ? initialStep.spec.bins : 10);

  // fillGaps
  const [fillDateKey, setFillDateKey] = useState(initialStep?.type === 'fillGaps' ? initialStep.spec.dateKey : columns[0] ?? '');
  const [fillMethod, setFillMethod] = useState<typeof FILL_METHODS[number]>(
    initialStep?.type === 'fillGaps' ? initialStep.spec.method : 'zero',
  );

  const inputStyle: React.CSSProperties = {
    padding: '4px 8px', fontSize: 12, fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
    border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
    borderRadius: 2, background: tokens.colors?.surface || '#fff',
    color: tokens.colors?.textPrimary || '#1a1a1a', outline: 'none', width: '100%',
  };
  const selectStyle: React.CSSProperties = { ...inputStyle, cursor: 'pointer' };
  const labelStyle: React.CSSProperties = {
    fontSize: 10, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em',
    color: tokens.colors?.textMuted || '#888', marginBottom: 2,
    fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
  };
  const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column', gap: 2 };
  const addBtnStyle: React.CSSProperties = {
    padding: '2px 8px', fontSize: 11, fontWeight: 500,
    fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
    background: 'transparent', color: tokens.colors?.series?.blue || '#014d64',
    border: `1px dashed ${tokens.colors?.series?.blue || '#014d64'}40`,
    borderRadius: 2, cursor: 'pointer',
  };

  function handleAdd() {
    switch (stepType) {
      case 'groupBy': {
        const aggregations: Record<string, AggFn> = {};
        gbAggs.forEach(a => { aggregations[a.col] = a.fn; });
        onAdd({ type: 'groupBy', spec: { keys: gbKeys, aggregations } });
        break;
      }
      case 'sort':
        onAdd({ type: 'sort', spec: sortCriteria.map(c => ({ key: c.key, direction: c.dir })) });
        break;
      case 'filter': {
        const specs = filterConditions.map(c => {
          let val: unknown = c.value;
          const num = Number(c.value);
          if (c.value !== '' && !isNaN(num)) val = num;
          return { key: c.key, op: c.op, value: val };
        });
        onAdd({ type: 'filter', spec: specs });
        break;
      }
      case 'topN':
        onAdd({ type: 'topN', spec: { key: topNKey, n: topNCount, direction: topNDir } });
        break;
      case 'pivot':
        onAdd({ type: 'pivot', spec: { rowKey: pivotRow, colKey: pivotCol, valueKey: pivotVal } });
        break;
      case 'unpivot':
        onAdd({ type: 'unpivot', spec: { idColumns: [unpivotId] } });
        break;
      case 'window': {
        const spec: any = { key: winKey, fn: winFn, outputKey: winOut || `${winFn}_${winKey}` };
        if (winPartition) spec.partitionBy = winPartition;
        if (winFn === 'movingAvg' && winSize > 0) spec.windowSize = winSize;
        onAdd({ type: 'window', spec: [spec] });
        break;
      }
      case 'bin':
        onAdd({ type: 'bin', spec: { key: binKey, bins: binCount, outputKey: `${binKey}_bin` } });
        break;
      case 'fillGaps':
        onAdd({ type: 'fillGaps', spec: { dateKey: fillDateKey, valueKeys: columns.filter(c => c !== fillDateKey), method: fillMethod } });
        break;
    }
  }

  // Step type selection phase
  if (!stepType) {
    const grouped = CATEGORY_ORDER.map(cat => ({
      cat,
      label: CATEGORY_LABELS[cat],
      steps: STEP_TYPE_INFO.filter(s => s.category === cat),
    }));

    return (
      <div style={{
        padding: 12, background: `${tokens.colors?.series?.blue || '#014d64'}08`,
        border: `1px solid ${tokens.colors?.series?.blue || '#014d64'}25`,
        borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 12,
      }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: tokens.colors?.textPrimary || '#1a1a1a', fontFamily: tokens.fonts?.ui || 'Inter, sans-serif' }}>
          Choose transform type
        </div>
        {grouped.map(g => (
          <div key={g.cat}>
            <div style={{
              fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em',
              color: tokens.colors?.textMuted || '#888', marginBottom: 4,
              fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
            }}>
              {g.label}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {g.steps.map(s => (
                <button
                  key={s.type}
                  onClick={() => setStepType(s.type)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 8, padding: '6px 8px',
                    background: tokens.colors?.surface || '#fff',
                    border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`,
                    borderRadius: 2, cursor: 'pointer', textAlign: 'left',
                    fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
                  }}
                >
                  <span style={{ fontSize: 14, lineHeight: '18px', flexShrink: 0, width: 18, textAlign: 'center' }}>
                    {s.icon}
                  </span>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 600, color: tokens.colors?.textPrimary || '#1a1a1a' }}>
                      {s.label}
                    </div>
                    <div style={{ fontSize: 11, color: tokens.colors?.textMuted || '#888', lineHeight: 1.3, marginTop: 1 }}>
                      {s.description}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
        <button
          onClick={onCancel}
          style={{
            padding: '6px 12px', fontSize: 12, fontWeight: 500,
            fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
            background: 'transparent', color: tokens.colors?.textMuted || '#888',
            border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2, cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    );
  }

  // Config phase — step type selected
  const info = STEP_TYPE_INFO.find(s => s.type === stepType);

  return (
    <div style={{
      padding: 12, background: `${tokens.colors?.series?.blue || '#014d64'}08`,
      border: `1px solid ${tokens.colors?.series?.blue || '#014d64'}25`,
      borderRadius: 3, display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ fontSize: 14 }}>{info?.icon}</span>
        <span style={{ fontSize: 13, fontWeight: 600, color: tokens.colors?.textPrimary || '#1a1a1a', fontFamily: tokens.fonts?.ui || 'Inter, sans-serif' }}>
          {info?.label ?? stepType}
        </span>
        {!isEdit && (
          <button
            onClick={() => setStepType('')}
            style={{
              marginLeft: 'auto', padding: '1px 6px', fontSize: 10,
              background: 'transparent', color: tokens.colors?.textMuted || '#888',
              border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2, cursor: 'pointer',
              fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
            }}
          >
            Change
          </button>
        )}
      </div>

      {/* groupBy — multi-key, multi-agg */}
      {stepType === 'groupBy' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Group by columns</label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {columns.map(col => (
                <label key={col} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer', color: tokens.colors?.textPrimary || '#1a1a1a' }}>
                  <input
                    type="checkbox"
                    checked={gbKeys.includes(col)}
                    onChange={() => {
                      setGbKeys(prev => prev.includes(col) ? prev.filter(k => k !== col) : [...prev, col]);
                    }}
                    style={{ margin: 0 }}
                  />
                  {col}
                </label>
              ))}
            </div>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Aggregations</label>
            {gbAggs.map((agg, i) => (
              <div key={i} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                <select
                  value={agg.fn}
                  onChange={e => {
                    const next = [...gbAggs];
                    next[i] = { ...agg, fn: e.target.value as AggFn };
                    setGbAggs(next);
                  }}
                  style={{ ...selectStyle, flex: '0 0 80px' }}
                >
                  {AGG_FNS.map(f => <option key={f} value={f}>{f}</option>)}
                </select>
                <select
                  value={agg.col}
                  onChange={e => {
                    const next = [...gbAggs];
                    next[i] = { ...agg, col: e.target.value };
                    setGbAggs(next);
                  }}
                  style={{ ...selectStyle, flex: 1 }}
                >
                  {columns.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                {gbAggs.length > 1 && (
                  <button
                    onClick={() => setGbAggs(prev => prev.filter((_, j) => j !== i))}
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', fontSize: 14, color: tokens.colors?.textMuted || '#888' }}
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
            <button onClick={() => setGbAggs(prev => [...prev, { col: columns[0] ?? '', fn: 'sum' }])} style={addBtnStyle}>
              + Add aggregation
            </button>
          </div>
        </>
      )}

      {/* sort — multi-criteria */}
      {stepType === 'sort' && (
        <div style={fieldStyle}>
          <label style={labelStyle}>Sort criteria</label>
          {sortCriteria.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <select value={c.key} onChange={e => { const next = [...sortCriteria]; next[i] = { ...c, key: e.target.value }; setSortCriteria(next); }} style={{ ...selectStyle, flex: 1 }}>
                {columns.map(col => <option key={col} value={col}>{col}</option>)}
              </select>
              <select value={c.dir} onChange={e => { const next = [...sortCriteria]; next[i] = { ...c, dir: e.target.value as 'asc' | 'desc' }; setSortCriteria(next); }} style={{ ...selectStyle, flex: '0 0 90px' }}>
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
              {sortCriteria.length > 1 && (
                <button onClick={() => setSortCriteria(prev => prev.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', fontSize: 14, color: tokens.colors?.textMuted || '#888' }}>×</button>
              )}
            </div>
          ))}
          <button onClick={() => setSortCriteria(prev => [...prev, { key: columns[0] ?? '', dir: 'desc' }])} style={addBtnStyle}>
            + Add criterion
          </button>
        </div>
      )}

      {/* filter — multi-condition */}
      {stepType === 'filter' && (
        <div style={fieldStyle}>
          <label style={labelStyle}>Conditions</label>
          {filterConditions.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
              <select value={c.key} onChange={e => { const next = [...filterConditions]; next[i] = { ...c, key: e.target.value }; setFilterConditions(next); }} style={{ ...selectStyle, flex: 1 }}>
                {columns.map(col => <option key={col} value={col}>{col}</option>)}
              </select>
              <select value={c.op} onChange={e => { const next = [...filterConditions]; next[i] = { ...c, op: e.target.value as typeof FILTER_OPS[number] }; setFilterConditions(next); }} style={{ ...selectStyle, flex: '0 0 70px' }}>
                {FILTER_OPS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              {c.op !== 'notNull' && (
                <input type="text" value={c.value} onChange={e => { const next = [...filterConditions]; next[i] = { ...c, value: e.target.value }; setFilterConditions(next); }} style={{ ...inputStyle, flex: 1 }} placeholder="Value" />
              )}
              {filterConditions.length > 1 && (
                <button onClick={() => setFilterConditions(prev => prev.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '0 2px', fontSize: 14, color: tokens.colors?.textMuted || '#888' }}>×</button>
              )}
            </div>
          ))}
          <button onClick={() => setFilterConditions(prev => [...prev, { key: columns[0] ?? '', op: 'eq', value: '' }])} style={addBtnStyle}>
            + Add condition
          </button>
        </div>
      )}

      {/* topN */}
      {stepType === 'topN' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Column</label>
            <select value={topNKey} onChange={e => setTopNKey(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Count</label>
            <input type="number" value={topNCount} onChange={e => setTopNCount(Number(e.target.value) || 5)} min={1} style={inputStyle} />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Direction</label>
            <select value={topNDir} onChange={e => setTopNDir(e.target.value as 'top' | 'bottom')} style={selectStyle}>
              <option value="top">Top</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>
        </>
      )}

      {/* pivot */}
      {stepType === 'pivot' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Row key</label>
            <select value={pivotRow} onChange={e => setPivotRow(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Column key</label>
            <select value={pivotCol} onChange={e => setPivotCol(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Value key</label>
            <select value={pivotVal} onChange={e => setPivotVal(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </>
      )}

      {/* unpivot */}
      {stepType === 'unpivot' && (
        <div style={fieldStyle}>
          <label style={labelStyle}>ID column(s)</label>
          <select value={unpivotId} onChange={e => setUnpivotId(e.target.value)} style={selectStyle}>
            {columns.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      )}

      {/* window — with partitionBy and windowSize */}
      {stepType === 'window' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Source column</label>
            <select value={winKey} onChange={e => setWinKey(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Function</label>
            <select value={winFn} onChange={e => setWinFn(e.target.value as typeof WINDOW_FNS[number])} style={selectStyle}>
              {WINDOW_FNS.map(f => <option key={f} value={f}>{f}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Partition by (optional)</label>
            <select value={winPartition} onChange={e => setWinPartition(e.target.value)} style={selectStyle}>
              <option value="">None</option>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {winFn === 'movingAvg' && (
            <div style={fieldStyle}>
              <label style={labelStyle}>Window size</label>
              <input type="number" value={winSize} onChange={e => setWinSize(Number(e.target.value) || 3)} min={2} style={inputStyle} />
            </div>
          )}
          <div style={fieldStyle}>
            <label style={labelStyle}>Output name</label>
            <input type="text" value={winOut} onChange={e => setWinOut(e.target.value)} style={inputStyle} placeholder={`${winFn}_${winKey}`} />
          </div>
        </>
      )}

      {/* bin */}
      {stepType === 'bin' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Column</label>
            <select value={binKey} onChange={e => setBinKey(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Number of bins</label>
            <input type="number" value={binCount} onChange={e => setBinCount(Number(e.target.value) || 10)} min={2} style={inputStyle} />
          </div>
        </>
      )}

      {/* fillGaps */}
      {stepType === 'fillGaps' && (
        <>
          <div style={fieldStyle}>
            <label style={labelStyle}>Date column</label>
            <select value={fillDateKey} onChange={e => setFillDateKey(e.target.value)} style={selectStyle}>
              {columns.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Fill method</label>
            <select value={fillMethod} onChange={e => setFillMethod(e.target.value as typeof FILL_METHODS[number])} style={selectStyle}>
              {FILL_METHODS.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </>
      )}

      {/* Action buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={handleAdd}
          style={{
            flex: 1, padding: '6px 12px', fontSize: 12, fontWeight: 600,
            fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
            background: tokens.colors?.series?.blue || '#014d64',
            color: '#fff', border: 'none', borderRadius: 2, cursor: 'pointer',
          }}
        >
          {isEdit ? 'Save' : 'Add Step'}
        </button>
        <button
          onClick={onCancel}
          style={{
            padding: '6px 12px', fontSize: 12, fontWeight: 500,
            fontFamily: tokens.fonts?.ui || 'Inter, sans-serif',
            background: 'transparent', color: tokens.colors?.textMuted || '#888',
            border: `1px solid ${tokens.colors?.border || '#e0e0e0'}`, borderRadius: 2, cursor: 'pointer',
          }}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
