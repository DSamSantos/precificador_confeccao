import { useState, useEffect } from 'preact/hooks';
import { useStore } from '@hooks/useStore';
import { useTheme } from '@hooks/useTheme';
import { useToast } from '@hooks/useToast';
import {
  NotebookCard,
  CardHeader,
  Button,
  Field,
  SelectField,
  DataTable
} from '@components/common';
import { currencyRenderer } from '@components/common';

const PROFIT_RULES_DEFAULT = [
  { nivel: 'Fácil', fatorMax: 1.0, margemLucro: 0.30 },
  { nivel: 'Médio', fatorMax: 1.5, margemLucro: 0.40 },
  { nivel: 'Alto', fatorMax: 99, margemLucro: 0.50 }
];

const THEME_OPTIONS = [
  { value: 'auto', label: 'Furrow Auto (sistema)' },
  { value: 'light', label: 'Furrow Light (claro)' },
  { value: 'dark', label: 'Furrow Dark (escuro)' }
];

export default function ConfigScreen(props) {
  const { entities, selectors, actions } = useStore();
  const { mode: colorMode, setMode: setColorMode } = useTheme();
  const { success, error } = useToast();

  const [config, setConfig] = useState({
    minhaHora: selectors.configObject.value.minhaHora || 15,
    regraValorInsumo: selectors.configObject.value.regraValorInsumo || 'maior',
    precoMinimoPeca: selectors.configObject.value.precoMinimoPeca || 0,
    regraLucro: (() => {
      try { return JSON.parse(selectors.configObject.value.regraLucro || JSON.stringify(PROFIT_RULES_DEFAULT)); } catch { return PROFIT_RULES_DEFAULT; }
    })()
  });

  const [editingRuleIndex, setEditingRuleIndex] = useState(null);
  const [editRule, setEditRule] = useState({ nivel: '', fatorMax: '', margemLucro: '' });

  // Load config from store on mount
  useEffect(() => {
    const loadConfig = async () => {
      const hora = await actions.getConfig('minhaHora', 15);
      const regra = await actions.getConfig('regraValorInsumo', 'maior');
      const min = await actions.getConfig('precoMinimoPeca', 0);
      const lucro = await actions.getConfig('regraLucro', JSON.stringify(PROFIT_RULES_DEFAULT));

      setConfig({
        minhaHora: hora,
        regraValorInsumo: regra,
        precoMinimoPeca: min,
        regraLucro: (() => { try { return JSON.parse(lucro); } catch { return PROFIT_RULES_DEFAULT; } })()
      });
    };
    loadConfig();
  }, []);

  const handleConfigChange = async (key, value) => {
    setConfig(prev => ({ ...prev, [key]: value }));
    await actions.setConfig(key, value);
  };

  const handleRuleChange = (index, field, value) => {
    setConfig(prev => {
      const newRules = [...prev.regraLucro];
      newRules[index] = { ...newRules[index], [field]: field === 'margemLucro' ? parseFloat(value) / 100 : value };
      return { ...prev, regraLucro: newRules };
    });
  };

  // Salva a régua inteira (usa o estado atual, não closure stale)
  const saveRules = async () => {
    await actions.setConfig('regraLucro', JSON.stringify(config.regraLucro));
    success('Régua de lucro salva');
  };

  const startEditRule = (index) => {
    setEditingRuleIndex(index);
    const r = config.regraLucro[index];
    setEditRule({ nivel: r.nivel, fatorMax: String(r.fatorMax), margemLucro: String(Math.round(r.margemLucro * 100)) });
  };

  const saveEditRule = () => {
    // Validação de faixas
    const fatorMax = parseFloat(editRule.fatorMax);
    const margemLucro = parseFloat(editRule.margemLucro) / 100; // % → fração (uma vez só)

    if (!editRule.nivel?.trim()) {
      error('Informe o nome do nível');
      return;
    }
    if (!fatorMax || fatorMax < 0.1) {
      error('Fator máximo deve ser ≥ 0.1');
      return;
    }
    if (margemLucro < 0 || margemLucro > 1) {
      error('Margem deve estar entre 0% e 100%');
      return;
    }

    // Ordem crescente de fatorMax (regras aplicadas em ordem)
    const regras = [...config.regraLucro];
    regras[editingRuleIndex] = { ...regras[editingRuleIndex], nivel: editRule.nivel.trim(), fatorMax, margemLucro };
    regras.sort((a, b) => a.fatorMax - b.fatorMax);

    setConfig(prev => ({ ...prev, regraLucro: regras }));
    setEditingRuleIndex(null);
    saveRules();
  };

  const addRule = () => {
    const novoFatorMax = config.regraLucro.length > 0
      ? Math.max(...config.regraLucro.map(r => r.fatorMax)) + 0.5
      : 1.0;
    const newRule = { nivel: 'Novo nível', fatorMax: novoFatorMax, margemLucro: 0.30 };
    setConfig(prev => ({ ...prev, regraLucro: [...prev.regraLucro, newRule] }));
    saveRules();
  };

  const deleteRule = async (index) => {
    const nivel = config.regraLucro[index]?.nivel || 'esta regra';
    if (window.confirm(`Excluir a regra "${nivel}"?`)) {
      setConfig(prev => ({ ...prev, regraLucro: prev.regraLucro.filter((_, i) => i !== index) }));
      saveRules();
      success('Regra excluída');
    }
  };

  const restoreDefaults = async () => {
    if (window.confirm('Restaurar todos os padrões originais?')) {
      await actions.setConfig('minhaHora', 15);
      await actions.setConfig('regraValorInsumo', 'maior');
      await actions.setConfig('precoMinimoPeca', 0);
      await actions.setConfig('regraLucro', JSON.stringify(PROFIT_RULES_DEFAULT));
      setConfig({
        minhaHora: 15,
        regraValorInsumo: 'maior',
        precoMinimoPeca: 0,
        regraLucro: PROFIT_RULES_DEFAULT
      });
      success('Padrões restaurados');
    }
  };

  return (
    <div className={`screen ${props.active ? 'active' : ''}`} id="screen-config" aria-labelledby="config-label">
      {/* Aparência — uma única configuração de tema */}
      <NotebookCard className="mb-6" ruled>
        <CardHeader title="Aparência" />
        <div className="ruled ruled-pad space-y-4">
          <div>
            <SelectField
              name="tema"
              label="Tema Visual"
              value={colorMode.value}
              onChange={(v) => setColorMode(v)}
              options={THEME_OPTIONS}
              aria-label="Selecionar tema visual"
            />
            <p className="text-caption text-secondary mt-1">Escolha o esquema de cores do app (persistido localmente)</p>
          </div>
        </div>
      </NotebookCard>

      {/* Parâmetros Principais */}
      <NotebookCard className="mb-6" ruled>
        <CardHeader title="Parâmetros Principais" />
        <div className="ruled ruled-pad space-y-4">
          <Field
            name="minhaHora"
            label="Minha Hora (R$)"
            type="number"
            value={config.minhaHora}
            onChange={(v) => handleConfigChange('minhaHora', parseFloat(v) || 0)}
            min={1}
            max={999}
            step={1}
            className="num"
          />
          <p className="text-caption text-secondary">Valor da hora de mão de obra</p>

          <SelectField
            name="regraValorInsumo"
            label="Regra Valor Insumo"
            value={config.regraValorInsumo}
            onChange={(v) => handleConfigChange('regraValorInsumo', v)}
            options={[
              { value: 'maior', label: 'Maior preço pago' },
              { value: 'ultimo', label: 'Último preço pago' }
            ]}
          />
          <p className="text-caption text-secondary">Maior preço pago protege a margem; último usa a compra mais recente.</p>

          <Field
            name="precoMinimoPeca"
            label="Preço Mínimo Peça (R$)"
            type="number"
            value={config.precoMinimoPeca}
            onChange={(v) => handleConfigChange('precoMinimoPeca', parseFloat(v) || 0)}
            min={0}
            max={9999}
            step={1}
            className="num"
          />
          <p className="text-caption text-secondary">Piso opcional por peça</p>
        </div>
      </NotebookCard>

      {/* Regras de Lucro */}
      <NotebookCard className="mb-6" ruled>
        <CardHeader
          title="Regras de Lucro (Régua de Margem)"
          actions={<Button variant="secondary" size="sm" onClick={addRule}>+ Adicionar Regra</Button>}
        />
        <DataTable
          columns={[
            { key: 'nivel', label: 'Nível', render: (v, row) => editingRuleIndex === row.index ? (
              <Field key="edit-nivel" value={editRule.nivel} onChange={(v) => setEditRule({ ...editRule, nivel: v })} placeholder="Nome" style={{ width: '100%' }} />
            ) : v },
            { key: 'fatorMax', label: 'Fator Máx', className: 'text-center', render: (v, row) => editingRuleIndex === row.index ? (
              <Field key="edit-fator" type="number" value={editRule.fatorMax} onChange={(v) => setEditRule({ ...editRule, fatorMax: v })} min={0.1} step={0.1} className="num" style={{ width: '80px' }} />
            ) : v.toFixed(1) },
            { key: 'margemLucro', label: 'Margem Lucro %', className: 'text-center', render: (v, row) => editingRuleIndex === row.index ? (
              <Field key="edit-margem" type="number" value={Math.round(editRule.margemLucro * 100)} onChange={(v) => setEditRule({ ...editRule, margemLucro: parseFloat(v) / 100 })} min={0} max={100} step={1} className="num" style={{ width: '80px' }} />
            ) : `${Math.round(v * 100)}%` },
            { key: 'acoes', label: '', className: 'text-center', render: (v, row) => (
              <div className="flex gap-2 justify-center">
                <Button variant="secondary" size="sm" onClick={() => startEditRule(row.index)}>Editar</Button>
                <Button variant="destructive" size="sm" onClick={() => deleteRule(row.index)}>Excluir</Button>
              </div>
            ) }
          ]}
          data={config.regraLucro.map((r, i) => ({ ...r, index: i }))}
          keyField="index"
          />
          <p className="text-caption text-secondary mt-2">As regras são aplicadas em ordem. A primeira cujo fator máximo seja maior ou igual ao fator da peça define a margem.</p>
          <div className="flex gap-2 mt-3">
            <Button variant="ghost" size="sm" onClick={saveRules} disabled={editingRuleIndex !== null}>Salvar Régua</Button>
            {editingRuleIndex !== null && (
              <>
                <Button variant="secondary" size="sm" onClick={saveEditRule}>Salvar Alteração</Button>
                <Button variant="outline" size="sm" onClick={() => setEditingRuleIndex(null)}>Cancelar</Button>
              </>
            )}
          </div>
        </NotebookCard>

      {/* Restaurar Padrões */}
      <NotebookCard className="text-center" style={{ padding: 'var(--space-4)' }}>
        <Button variant="secondary" onClick={restoreDefaults}>Restaurar Padrões Originais</Button>
      </NotebookCard>
    </div>
  );
}
