/* ============================================================
   PRECIFICADOR DA DANIELLE — CADASTROS
   Compras, Insumos, Tipos de Roupa, Tamanhos e Padrões
   Geridos em bottom sheets (showSheet) com persistência em IndexedDB.
   ============================================================ */

import { state, idb, STORES, notifyChange } from './state.js';
import { showSheet, showToast, formatCurrency, formatDate, formatNumber } from './components.js';
import {
  hojeISO,
  valorUnitarioCompra,
  resolverInsumoId,
  nomeInsumoCompra,
  criarCompra,
  atualizarCompra,
  criarInsumo,
  atualizarInsumo,
  alternarAtivo,
  atualizarTipo,
  atualizarTamanho,
  atualizarPadrao,
} from './domain.js';
import { regraDaMargem } from './pricing.js';

// ============================================================
// HELPERS
// ============================================================
function esc(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));
}

function setSheetContent(sheet, html) {
  const content = sheet.querySelector('.sheet-content');
  if (content) content.innerHTML = html;
  sheet.scrollTop = 0;
}

function notificar(prop) {
  notifyChange(`data.${prop}`);
  window.dispatchEvent(new CustomEvent('precificador:changed'));
}

/**
 * Persiste um item (put) ou remove (delete) no IndexedDB e sincroniza o estado.
 */
async function persistir(store, prop, itemOuId, acao = 'put') {
  const id = typeof itemOuId === 'string' ? itemOuId : itemOuId.id;
  if (acao === 'delete') {
    await idb.delete(store, id);
    state.data[prop] = state.data[prop].filter((x) => x.id !== id);
  } else if (state.data[prop].some((x) => x.id === id)) {
    await idb.put(store, itemOuId);
    state.data[prop] = state.data[prop].map((x) => (x.id === id ? itemOuId : x));
  } else {
    await idb.put(store, itemOuId);
    state.data[prop] = [...state.data[prop], itemOuId];
  }
  notificar(prop);
}

function qtdFormatada(valor) {
  return formatNumber(valor, 2).replace(/,00$/, '');
}

// ============================================================
// INIT — cards da tela Cadastros
// ============================================================
export function initCadastrosScreen() {
  const cards = document.querySelectorAll('#screen-cadastrar [data-section]');
  cards.forEach((card) => {
    const abrir = () => {
      const secao = card.dataset.section;
      const acoes = {
        compras: abrirCompras,
        insumos: abrirInsumos,
        tipos: abrirTipos,
        tamanhos: abrirTamanhos,
        padroes: abrirPadroes,
      };
      acoes[secao]?.();
    };
    card.addEventListener('click', abrir);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        abrir();
      }
    });
  });
}

// ============================================================
// COMPRAS
// ============================================================
async function abrirCompras() {
  const sheet = await showSheet('<div role="region" aria-label="Lista de compras"></div>', { title: 'Compras' });

  const renderLista = () => {
    const compras = [...state.data.compras].sort((a, b) =>
      String(b.data || '').localeCompare(String(a.data || '')) ||
      String(b.id || '').localeCompare(String(a.id || ''))
    );
    const regra = state.data.config.regra_valor_insumo === 'ultimo'
      ? 'último preço pago'
      : 'maior preço pago';

    setSheetContent(sheet, `
      <div class="flex items-center justify-between gap-2 mb-4">
        <p class="text-caption text-secondary">Valor aplicado: <strong>${regra}</strong></p>
        <button type="button" class="btn btn-primary btn-sm" id="btn-nova-compra">+ Nova compra</button>
      </div>
      ${compras.length === 0
        ? '<p class="text-body-sm text-secondary">Nenhuma compra registrada ainda. Registre a primeira compra para o valor do insumo ser usado na precificação.</p>'
        : `
        <table class="data-table" role="grid">
          <thead>
            <tr>
              <th class="text-left">Data</th>
              <th class="text-left">Insumo</th>
              <th class="text-right">Qtd</th>
              <th class="text-right">Valor Unit.</th>
              <th class="text-right">Total</th>
              <th class="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${compras.map((c) => {
              const insumo = state.data.insumos.find((i) => i.id === c.insumo || i.nome === c.insumo);
              const nome = nomeInsumoCompra(c, state.data.insumos);
              return `
                <tr data-id="${esc(c.id)}">
                  <td data-label="Data">${formatDate(c.data)}</td>
                  <td data-label="Insumo">
                    ${esc(nome)}
                    ${c.fornecedor ? `<span class="text-caption text-secondary"> · ${esc(c.fornecedor)}</span>` : ''}
                  </td>
                  <td data-label="Qtd" class="text-right">${qtdFormatada(c.quantidade)} ${esc(insumo?.unidade || '')}</td>
                  <td data-label="Valor Unit." class="text-right">${formatCurrency(valorUnitarioCompra(c))}</td>
                  <td data-label="Total" class="text-right"><strong>${formatCurrency(c.valor_total)}</strong></td>
                  <td data-label="Ações" class="text-center">
                    <div class="flex gap-1 justify-center">
                      <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="editar" data-id="${esc(c.id)}" aria-label="Editar compra de ${esc(nome)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg></button>
                      <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="excluir" data-id="${esc(c.id)}" aria-label="Excluir compra de ${esc(nome)}" style="color: var(--color-error-500);"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg></button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `}
    `);

    sheet.querySelector('#btn-nova-compra')?.addEventListener('click', () => renderForm());
    sheet.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = state.data.compras.find((c) => c.id === btn.dataset.id);
        if (!item) return;
        if (btn.dataset.action === 'editar') {
          renderForm(item);
        } else if (btn.dataset.action === 'excluir') {
          if (!confirm(`Excluir a compra de ${nomeInsumoCompra(item, state.data.insumos)} (${formatDate(item.data)})?`)) return;
          await persistir(STORES.COMPRAS, 'compras', item.id, 'delete');
          showToast('Compra excluída', 'success');
          renderLista();
        }
      });
    });
  };

  function renderForm(item = null) {
    const insumosDisponiveis = state.data.insumos.filter(
      (i) => i.ativo !== 'N' || resolverInsumoId(item?.insumo, state.data.insumos) === i.id
    );

    if (insumosDisponiveis.length === 0) {
      setSheetContent(sheet, `
        <p class="text-body-sm text-secondary mb-4">Cadastre pelo menos um insumo antes de registrar compras.</p>
        <button type="button" class="btn btn-secondary btn-full" id="btn-voltar-compra">Voltar</button>
      `);
      sheet.querySelector('#btn-voltar-compra').addEventListener('click', renderLista);
      return;
    }

    const insumoAtual = resolverInsumoId(item?.insumo, state.data.insumos) || '';
    setSheetContent(sheet, `
      <form id="form-compra" novalidate>
        <div class="field-wrapper">
          <label class="field-label" for="compra-data">Data</label>
          <input class="input-field" type="date" id="compra-data" value="${esc(item?.data || hojeISO())}" required>
        </div>
        <div class="field-wrapper">
          <label class="field-label" for="compra-insumo">Insumo</label>
          <select class="select-field" id="compra-insumo" required>
            <option value="">Selecione</option>
            ${insumosDisponiveis.map((i) => `
              <option value="${esc(i.id)}" ${i.id === insumoAtual ? 'selected' : ''}>${esc(i.nome)} (${esc(i.unidade)})</option>
            `).join('')}
          </select>
        </div>
        <div class="grid grid-cols-2 gap-3 mt-4">
          <div class="field-wrapper">
            <label class="field-label" for="compra-qtd">Quantidade</label>
            <input class="input-field" type="number" id="compra-qtd" min="0.01" step="0.01" inputmode="decimal"
                   value="${item ? esc(item.quantidade) : ''}" placeholder="Ex.: 2" required>
          </div>
          <div class="field-wrapper">
            <label class="field-label" for="compra-total">Valor total (R$)</label>
            <input class="input-field" type="number" id="compra-total" min="0.01" step="0.01" inputmode="decimal"
                   value="${item ? esc(item.valor_total) : ''}" placeholder="Ex.: 24,00" required>
          </div>
        </div>
        <p class="text-caption text-secondary mt-2" id="compra-unitario" aria-live="polite">Valor unitário: R$ 0,00</p>
        <div class="field-wrapper">
          <label class="field-label" for="compra-fornecedor">Fornecedor (opcional)</label>
          <input class="input-field" type="text" id="compra-fornecedor" value="${esc(item?.fornecedor || '')}" placeholder="Ex.: Loja da esquina">
        </div>
        <div class="flex gap-3 mt-4">
          <button type="button" class="btn btn-secondary flex-1" id="btn-cancelar-compra">Cancelar</button>
          <button type="submit" class="btn btn-primary flex-1" id="btn-salvar-compra">Salvar</button>
        </div>
      </form>
    `);

    const qtdEl = sheet.querySelector('#compra-qtd');
    const totalEl = sheet.querySelector('#compra-total');
    const unitarioEl = sheet.querySelector('#compra-unitario');
    const atualizarUnitario = () => {
      const unitario = valorUnitarioCompra({ quantidade: qtdEl.value, valor_total: totalEl.value });
      unitarioEl.textContent = `Valor unitário: ${formatCurrency(unitario)}`;
    };
    qtdEl.addEventListener('input', atualizarUnitario);
    totalEl.addEventListener('input', atualizarUnitario);
    atualizarUnitario();

    sheet.querySelector('#btn-cancelar-compra').addEventListener('click', renderLista);
    sheet.querySelector('#form-compra').addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = {
        data: sheet.querySelector('#compra-data').value,
        insumo: sheet.querySelector('#compra-insumo').value,
        quantidade: qtdEl.value,
        valor_total: totalEl.value,
        fornecedor: sheet.querySelector('#compra-fornecedor').value,
      };
      const resultado = item ? atualizarCompra(item, dados) : criarCompra(dados, state.data.compras);
      if (!resultado.ok) {
        showToast(resultado.erro, 'warning');
        return;
      }
      await persistir(STORES.COMPRAS, 'compras', resultado.compra);
      showToast(item ? 'Compra atualizada' : 'Compra registrada', 'success');
      renderLista();
    });
  }

  renderLista();
}

// ============================================================
// INSUMOS
// ============================================================
async function abrirInsumos() {
  const sheet = await showSheet('<div role="region" aria-label="Lista de insumos"></div>', { title: 'Insumos' });

  const renderLista = () => {
    const insumos = [...state.data.insumos].sort((a, b) =>
      String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')
    );

    setSheetContent(sheet, `
      <div class="flex items-center justify-between gap-2 mb-4">
        <p class="text-caption text-secondary">${insumos.filter((i) => i.ativo !== 'N').length} ativos de ${insumos.length}</p>
        <button type="button" class="btn btn-primary btn-sm" id="btn-novo-insumo">+ Novo insumo</button>
      </div>
      ${insumos.length === 0
        ? '<p class="text-body-sm text-secondary">Nenhum insumo cadastrado.</p>'
        : `
        <table class="data-table" role="grid">
          <thead>
            <tr>
              <th class="text-left">Insumo</th>
              <th class="text-left">Categoria</th>
              <th class="text-center">Unid.</th>
              <th class="text-center">Status</th>
              <th class="text-center">Ações</th>
            </tr>
          </thead>
          <tbody>
            ${insumos.map((i) => {
              const ativo = i.ativo !== 'N';
              return `
                <tr data-id="${esc(i.id)}">
                  <td data-label="Insumo">${esc(i.nome)}</td>
                  <td data-label="Categoria">${esc(i.categoria || '-')}</td>
                  <td data-label="Unid." class="text-center">${esc(i.unidade || 'un')}</td>
                  <td data-label="Status" class="text-center">${ativo ? 'Ativo' : 'Inativo'}</td>
                  <td data-label="Ações" class="text-center">
                    <div class="flex gap-1 justify-center">
                      <button type="button" class="btn btn-ghost btn-sm touch-comfort" data-action="editar" data-id="${esc(i.id)}" aria-label="Editar ${esc(i.nome)}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg></button>
                      <button type="button" class="btn btn-ghost btn-sm" data-action="toggle" data-id="${esc(i.id)}" aria-label="${ativo ? 'Desativar' : 'Reativar'} ${esc(i.nome)}">${ativo ? 'Desativar' : 'Reativar'}</button>
                    </div>
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      `}
    `);

    sheet.querySelector('#btn-novo-insumo')?.addEventListener('click', () => renderForm());
    sheet.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const item = state.data.insumos.find((i) => i.id === btn.dataset.id);
        if (!item) return;
        if (btn.dataset.action === 'editar') {
          renderForm(item);
        } else if (btn.dataset.action === 'toggle') {
          const atualizado = alternarAtivo(item);
          await persistir(STORES.INSUMOS, 'insumos', atualizado);
          showToast(atualizado.ativo === 'N' ? `${atualizado.nome} desativado` : `${atualizado.nome} reativado`, 'success');
          renderLista();
        }
      });
    });
  };

  function renderForm(item = null) {
    const categorias = [...new Set([
      'Tecido', 'Aviamento', 'Linha', 'Elástico', ...state.data.insumos.map((i) => i.categoria).filter(Boolean),
    ])];
    const unidades = ['m', 'un', 'kg', 'cm', 'rolo'];

    setSheetContent(sheet, `
      <form id="form-insumo" novalidate>
        <div class="field-wrapper">
          <label class="field-label" for="insumo-nome">Nome</label>
          <input class="input-field" type="text" id="insumo-nome" value="${esc(item?.nome || '')}" placeholder="Ex.: Tecido Voal" required>
        </div>
        <div class="field-wrapper">
          <label class="field-label" for="insumo-categoria">Categoria</label>
          <input class="input-field" type="text" id="insumo-categoria" list="categorias-insumo" value="${esc(item?.categoria || '')}" placeholder="Ex.: Tecido">
          <datalist id="categorias-insumo">
            ${categorias.map((c) => `<option value="${esc(c)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="field-wrapper">
          <label class="field-label" for="insumo-unidade">Unidade</label>
          <select class="select-field" id="insumo-unidade">
            ${unidades.map((u) => `<option value="${u}" ${((item?.unidade || 'un') === u) ? 'selected' : ''}>${u}</option>`).join('')}
            ${item?.unidade && !unidades.includes(item.unidade) ? `<option value="${esc(item.unidade)}" selected>${esc(item.unidade)}</option>` : ''}
          </select>
        </div>
        <div class="flex gap-3 mt-4">
          <button type="button" class="btn btn-secondary flex-1" id="btn-cancelar-insumo">Cancelar</button>
          <button type="submit" class="btn btn-primary flex-1" id="btn-salvar-insumo">Salvar</button>
        </div>
      </form>
    `);

    sheet.querySelector('#btn-cancelar-insumo').addEventListener('click', renderLista);
    sheet.querySelector('#form-insumo').addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = {
        nome: sheet.querySelector('#insumo-nome').value,
        categoria: sheet.querySelector('#insumo-categoria').value,
        unidade: sheet.querySelector('#insumo-unidade').value,
        ativo: item ? (item.ativo === 'N' ? 'N' : 'S') : 'S',
      };
      const resultado = item ? atualizarInsumo(item, dados) : criarInsumo(dados, state.data.insumos);
      if (!resultado.ok) {
        showToast(resultado.erro, 'warning');
        return;
      }
      await persistir(STORES.INSUMOS, 'insumos', resultado.insumo);
      showToast(item ? 'Insumo atualizado' : 'Insumo criado', 'success');
      renderLista();
    });
  }

  renderLista();
}

// ============================================================
// TIPOS DE ROUPA
// ============================================================
async function abrirTipos() {
  const sheet = await showSheet('<div role="region" aria-label="Tipos de roupa"></div>', { title: 'Tipos de Roupa' });

  const renderLista = () => {
    setSheetContent(sheet, `
      <p class="text-caption text-secondary mb-4">Edite nome, descrição e status dos tipos usados na precificação.</p>
      <div class="cadastro-list">
        ${state.data.tipos.map((t) => `
          <article class="card card-outlined" data-id="${esc(t.id)}">
            <div class="flex items-center justify-between gap-2 mb-1">
              <strong class="text-title-sm">${esc(t.nome)}</strong>
              <span class="card-badge">${t.ativo === 'N' ? 'Inativo' : 'Ativo'}</span>
            </div>
            <p class="text-body-sm text-secondary mb-3">${esc(t.descricao || 'Sem descrição')}</p>
            <button type="button" class="btn btn-secondary btn-sm" data-action="editar" data-id="${esc(t.id)}" aria-label="Editar tipo ${esc(t.nome)}">Editar</button>
          </article>
        `).join('')}
      </div>
    `);

    sheet.querySelectorAll('[data-action="editar"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = state.data.tipos.find((t) => t.id === btn.dataset.id);
        if (item) renderForm(item);
      });
    });
  };

  function renderForm(item) {
    setSheetContent(sheet, `
      <form id="form-tipo" novalidate>
        <div class="field-wrapper">
          <label class="field-label" for="tipo-nome">Nome</label>
          <input class="input-field" type="text" id="tipo-nome" value="${esc(item.nome)}" required>
        </div>
        <div class="field-wrapper">
          <label class="field-label" for="tipo-descricao">Descrição</label>
          <textarea class="input-field" id="tipo-descricao" rows="3">${esc(item.descricao || '')}</textarea>
        </div>
        <div class="field-wrapper">
          <label class="field-label" for="tipo-ativo">Disponível na precificação</label>
          <select class="select-field" id="tipo-ativo">
            <option value="S" ${item.ativo !== 'N' ? 'selected' : ''}>Sim</option>
            <option value="N" ${item.ativo === 'N' ? 'selected' : ''}>Não</option>
          </select>
        </div>
        <div class="flex gap-3 mt-4">
          <button type="button" class="btn btn-secondary flex-1" id="btn-cancelar-tipo">Cancelar</button>
          <button type="submit" class="btn btn-primary flex-1" id="btn-salvar-tipo">Salvar</button>
        </div>
      </form>
    `);

    sheet.querySelector('#btn-cancelar-tipo').addEventListener('click', renderLista);
    sheet.querySelector('#form-tipo').addEventListener('submit', async (e) => {
      e.preventDefault();
      const resultado = atualizarTipo(
        item,
        {
          nome: sheet.querySelector('#tipo-nome').value,
          descricao: sheet.querySelector('#tipo-descricao').value,
          ativo: sheet.querySelector('#tipo-ativo').value,
        },
        state.data.padronizacao
      );
      if (!resultado.ok) {
        showToast(resultado.erro, 'warning');
        return;
      }

      const chavesAnteriores = new Map(state.data.padronizacao.map((p) => [p.id, p.chave]));
      const padronizacaoAtualizada = resultado.padronizacao;

      await idb.put(STORES.TIPOS, resultado.tipo);
      state.data.tipos = state.data.tipos.map((t) => (t.id === resultado.tipo.id ? resultado.tipo : t));

      // Se o nome mudou, atualiza as chaves da padronização (Tipo-Tamanho)
      if (item.nome !== resultado.tipo.nome) {
        for (const p of padronizacaoAtualizada) {
          if (chavesAnteriores.get(p.id) !== p.chave) await idb.put(STORES.PADRONIZACAO, p);
        }
        state.data.padronizacao = padronizacaoAtualizada;
        notifyChange('data.padronizacao');
      }
      notificar('tipos');
      showToast('Tipo atualizado', 'success');
      renderLista();
    });
  }

  renderLista();
}

// ============================================================
// TAMANHOS
// ============================================================
async function abrirTamanhos() {
  const sheet = await showSheet('<div role="region" aria-label="Tamanhos"></div>', { title: 'Tamanhos' });
  const FAIXAS = ['Bebê', 'Criança', 'Adulto'];

  const renderLista = () => {
    const tamanhos = [...state.data.tamanhos].sort((a, b) => (Number(a.ordem) || 0) - (Number(b.ordem) || 0));
    setSheetContent(sheet, `
      <p class="text-caption text-secondary mb-4">Ajuste a faixa etária, a ordem de exibição e o status de cada tamanho.</p>
      <div class="cadastro-list">
        ${tamanhos.map((t) => {
          const ativo = t.ativo !== 'N';
          const faixa = FAIXAS.includes(t.faixa_etaria) ? t.faixa_etaria : 'Adulto';
          return `
            <article class="card card-outlined" data-id="${esc(t.id)}">
              <div class="flex items-center justify-between gap-2 mb-3">
                <strong class="text-title-sm">${esc(t.tamanho)}</strong>
                <span class="card-badge">${ativo ? 'Ativo' : 'Inativo'}</span>
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div class="field-wrapper">
                  <label class="field-label" for="tam-faixa-${esc(t.id)}">Faixa etária</label>
                  <select class="select-field" id="tam-faixa-${esc(t.id)}" data-field="faixa_etaria">
                    ${FAIXAS.map((f) => `<option value="${f}" ${f === faixa ? 'selected' : ''}>${f}</option>`).join('')}
                  </select>
                </div>
                <div class="field-wrapper">
                  <label class="field-label" for="tam-ordem-${esc(t.id)}">Ordem</label>
                  <input class="input-field" type="number" id="tam-ordem-${esc(t.id)}" min="1" step="1" data-field="ordem" value="${esc(t.ordem ?? 1)}">
                </div>
              </div>
              <button type="button" class="btn btn-ghost btn-sm mt-3" data-action="toggle" data-id="${esc(t.id)}">
                ${ativo ? 'Desativar' : 'Reativar'}
              </button>
            </article>
          `;
        }).join('')}
      </div>
    `);

    sheet.querySelectorAll('.card').forEach((card) => {
      const item = state.data.tamanhos.find((t) => t.id === card.dataset.id);
      if (!item) return;
      const salvar = async (dados) => {
        const resultado = atualizarTamanho(item, dados);
        if (!resultado.ok) {
          showToast(resultado.erro, 'warning');
          return;
        }
        await persistir(STORES.TAMANHOS, 'tamanhos', resultado.tamanho);
        showToast('Tamanho atualizado', 'success');
        renderLista();
      };
      card.querySelector('[data-field="faixa_etaria"]').addEventListener('change', (e) => {
        salvar({
          faixa_etaria: e.target.value,
          ordem: card.querySelector('[data-field="ordem"]').value,
          ativo: item.ativo === 'N' ? 'N' : 'S',
        });
      });
      card.querySelector('[data-field="ordem"]').addEventListener('change', (e) => {
        salvar({
          faixa_etaria: card.querySelector('[data-field="faixa_etaria"]').value,
          ordem: e.target.value,
          ativo: item.ativo === 'N' ? 'N' : 'S',
        });
      });
      card.querySelector('[data-action="toggle"]').addEventListener('click', async () => {
        const atualizado = alternarAtivo(item);
        await persistir(STORES.TAMANHOS, 'tamanhos', atualizado);
        showToast(atualizado.ativo === 'N' ? `Tamanho ${atualizado.tamanho} desativado` : `Tamanho ${atualizado.tamanho} reativado`, 'success');
        renderLista();
      });
    });
  };

  renderLista();
}

// ============================================================
// PADRÕES (Horas / Dificuldade) — Matriz Tipo × Tamanho
// ============================================================
async function abrirPadroes() {
  const sheet = await showSheet('<div role="region" aria-label="Matriz de padrões"></div>', { title: 'Padrões (Horas/Dificuldade)' });

  const reguaTexto = [...state.data.reguaMargem]
    .sort((a, b) => Number(a.fatorMax) - Number(b.fatorMax))
    .map((r) => `${r.nivel} (≤${r.fatorMax}): ${Math.round(r.margemLucro * 100)}%`)
    .join(' · ');

  const renderMatriz = () => {
    const tipos = state.data.tipos;
    const tamanhos = [...state.data.tamanhos]
      .sort((a, b) => (Number(a.ordem) || 0) - (Number(b.ordem) || 0));

    setSheetContent(sheet, `
      <p class="text-caption text-secondary mb-4">
        Horas estimadas e fator de dificuldade por Tipo × Tamanho. Margem pela régua: ${esc(reguaTexto || '-')}
      </p>
      ${tipos.map((tipo) => `
        <section class="mb-6" aria-label="Padrões de ${esc(tipo.nome)}">
          <h3 class="text-title-sm font-bold mb-2" style="color: var(--color-text-brand);">${esc(tipo.nome)}</h3>
          <div class="cadastro-list">
            ${tamanhos.map((tam) => {
              const chave = `${tipo.nome}-${tam.tamanho}`;
              const padrao = state.data.padronizacao.find(
                (p) => p.chave === chave || (p.tipo === tipo.nome && p.tamanho === tam.tamanho)
              );
              const margem = padrao ? regraDaMargem(padrao.fator_dificuldade, state.data.reguaMargem) : null;
              return `
                <article class="card card-outlined" data-tipo="${esc(tipo.nome)}" data-tamanho="${esc(tam.tamanho)}">
                  <div class="flex items-center justify-between gap-2 mb-3">
                    <strong class="text-label">${esc(tam.tamanho)} <span class="text-caption text-secondary">· ${esc(tam.faixa_etaria)}</span></strong>
                    <span class="text-caption text-secondary">${margem ? `Margem: ${Math.round((margem.margemLucro || 0) * 100)}% (${esc(margem.nivel || '-')})` : 'Sem padrão'}</span>
                  </div>
                  <div class="grid grid-cols-2 gap-3">
                    <div class="field-wrapper">
                      <label class="field-label" for="pad-horas-${esc(tipo.id)}-${esc(tam.tamanho)}">Horas estimadas</label>
                      <input class="input-field" type="number" id="pad-horas-${esc(tipo.id)}-${esc(tam.tamanho)}" min="0.5" max="99" step="0.5" inputmode="decimal" data-field="horas_estimadas" value="${padrao ? esc(padrao.horas_estimadas) : ''}" placeholder="Ex.: 5">
                    </div>
                    <div class="field-wrapper">
                      <label class="field-label" for="pad-fator-${esc(tipo.id)}-${esc(tam.tamanho)}">Fator dificuldade</label>
                      <input class="input-field" type="number" id="pad-fator-${esc(tipo.id)}-${esc(tam.tamanho)}" min="0.1" max="99" step="0.05" inputmode="decimal" data-field="fator_dificuldade" value="${padrao ? esc(padrao.fator_dificuldade) : ''}" placeholder="Ex.: 1.4">
                    </div>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      `).join('')}
    `);

    sheet.querySelectorAll('article[data-tipo]').forEach((card) => {
      const tipo = card.dataset.tipo;
      const tamanho = card.dataset.tamanho;
      const horasEl = card.querySelector('[data-field="horas_estimadas"]');
      const fatorEl = card.querySelector('[data-field="fator_dificuldade"]');

      const salvar = async () => {
        const chave = `${tipo}-${tamanho}`;
        const existente = state.data.padronizacao.find(
          (p) => p.chave === chave || (p.tipo === tipo && p.tamanho === tamanho)
        );
        if (horasEl.value === '' && fatorEl.value === '') return;
        const horas = horasEl.value !== '' ? horasEl.value : existente?.horas_estimadas;
        const fator = fatorEl.value !== '' ? fatorEl.value : existente?.fator_dificuldade;
        const resultado = atualizarPadrao(state.data.padronizacao, {
          tipo,
          tamanho,
          horas_estimadas: horas,
          fator_dificuldade: fator,
        });
        if (!resultado.ok) {
          showToast(resultado.erro, 'warning');
          return;
        }
        await persistir(STORES.PADRONIZACAO, 'padronizacao', resultado.padrao);
        showToast('Padrão atualizado', 'success');
        renderMatriz();
      };

      horasEl.addEventListener('change', salvar);
      fatorEl.addEventListener('change', salvar);
    });
  };

  renderMatriz();
}
