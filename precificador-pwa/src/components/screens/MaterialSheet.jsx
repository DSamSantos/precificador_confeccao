import { useState, useEffect } from 'preact/hooks';
import { Sheet, SelectField, Field, Button } from '@components/common';
import { currencyRenderer } from '@components/common';
import { getValorUnitarioAplicado } from '@lib/pricing';

function parseDecimal(value) {
  const raw = String(value ?? '').trim().replace(',', '.');
  if (raw === '') return NaN;
  return Number(raw);
}

function formatDecimalInput(value) {
  if (value === '' || value == null) return '';
  const num = Number(value);
  if (!Number.isFinite(num)) return '';
  return String(num).replace('.', ',');
}

/**
 * Sheet de adicionar/editar material na Etapa 2 da precificação.
 * Seleciona um insumo ativo, sugere unidade e valor unitário (regra de compras)
 * e calcula o subtotal ao vivo.
 */
export default function MaterialSheet({
  open,
  material,
  insumos = [],
  compras = [],
  regraValorInsumo = 'maior',
  onSave,
  onClose,
  onGoToInsumos
}) {
  const [insumoId, setInsumoId] = useState('');
  const [quantidade, setQuantidade] = useState('1');
  const [valorUnitario, setValorUnitario] = useState('');
  const [unidade, setUnidade] = useState('');
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (material) {
      const found = insumos.find(i =>
        String(i.id) === String(material.insumoId) || i.nome === material.insumo
      );
      setInsumoId(found ? String(found.id) : '');
      setQuantidade(formatDecimalInput(material.quantidade ?? 1));
      setValorUnitario(formatDecimalInput(material.valorUnitario));
      setUnidade(material.unidade || found?.unidade || '');
    } else {
      setInsumoId('');
      setQuantidade('1');
      setValorUnitario('');
      setUnidade('');
    }
    setTouched({});
    setSubmitted(false);
  }, [open, material?.id]);

  const insumoSelecionado = insumos.find(i => String(i.id) === String(insumoId)) || null;
  const quantidadeNum = parseDecimal(quantidade);
  const valorNum = parseDecimal(valorUnitario);
  const temSugestao = insumoSelecionado
    ? getValorUnitarioAplicado(compras, insumoSelecionado.id, regraValorInsumo) > 0
    : false;
  const subtotal = Number.isFinite(quantidadeNum) && Number.isFinite(valorNum) && quantidadeNum > 0 && valorNum >= 0
    ? Math.round(quantidadeNum * valorNum * 100) / 100
    : 0;

  const errors = {};
  if (!insumoSelecionado) errors.insumoId = 'Selecione um material';
  if (!Number.isFinite(quantidadeNum) || quantidadeNum <= 0) errors.quantidade = 'Quantidade deve ser maior que zero';
  if (valorUnitario.trim() === '' || !Number.isFinite(valorNum) || valorNum < 0) {
    errors.valorUnitario = 'Informe o valor unitário';
  }
  const isValid = Object.keys(errors).length === 0;
  const showError = (field) => (submitted || touched[field]) && errors[field];

  const handleSelectInsumo = (id) => {
    setInsumoId(id);
    setTouched(t => ({ ...t, insumoId: true }));
    const insumo = insumos.find(i => String(i.id) === String(id));
    setUnidade(insumo?.unidade || '');
    const sugerido = insumo ? getValorUnitarioAplicado(compras, insumo.id, regraValorInsumo) : 0;
    setValorUnitario(sugerido > 0 ? formatDecimalInput(sugerido) : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitted(true);
    if (!isValid) return;
    setSaving(true);
    try {
      onSave?.({
        insumoId: insumoSelecionado.id,
        insumo: insumoSelecionado.nome,
        quantidade: quantidadeNum,
        unidade: insumoSelecionado.unidade || unidade || 'un',
        valorUnitario: valorNum,
        subtotal
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet open={open} onClose={onClose} title={material ? 'Editar material' : 'Adicionar material'}>
      {insumos.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-body text-secondary mb-4">
            Você ainda não tem insumos ativos cadastrados. Cadastre um insumo para poder adicionar materiais à peça.
          </p>
          <Button variant="primary" className="btn-full" onClick={onGoToInsumos}>
            Ir para Cadastros
          </Button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <SelectField
            name="insumoId"
            label="Material"
            value={insumoId}
            onChange={handleSelectInsumo}
            options={insumos.map(i => ({ value: String(i.id), label: i.nome }))}
            placeholder="Selecione o material"
            required
            error={showError('insumoId')}
            helperText={insumoSelecionado ? `Unidade de medida: ${insumoSelecionado.unidade || unidade || '—'}` : undefined}
          />

          <Field
            name="quantidade"
            label="Quantidade"
            type="text"
            inputMode="decimal"
            value={quantidade}
            onChange={(v) => setQuantidade(v)}
            onBlur={() => setTouched(t => ({ ...t, quantidade: true }))}
            placeholder="1"
            required
            error={showError('quantidade')}
          />

          <Field
            name="valorUnitario"
            label="Valor unitário (R$)"
            type="text"
            inputMode="decimal"
            value={valorUnitario}
            onChange={(v) => setValorUnitario(v)}
            onBlur={() => setTouched(t => ({ ...t, valorUnitario: true }))}
            placeholder="0,00"
            required
            error={showError('valorUnitario')}
            helperText={
              insumoSelecionado && !temSugestao
                ? 'Nenhuma compra cadastrada para este material — informe o valor pago.'
                : undefined
            }
          />

          <div className="material-subtotal" aria-live="polite">
            <span className="text-caption text-secondary">Subtotal do material</span>
            <strong className="text-title-sm text-ink">{currencyRenderer(subtotal)}</strong>
          </div>

          <div className="flex gap-3">
            <Button variant="secondary" className="btn-full" type="button" onClick={onClose}>
              Cancelar
            </Button>
            <Button variant="primary" className="btn-full" type="submit" disabled={saving}>
              {saving ? 'Salvando…' : material ? 'Salvar alterações' : 'Adicionar'}
            </Button>
          </div>
        </form>
      )}
    </Sheet>
  );
}
