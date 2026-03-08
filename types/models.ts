export type AuthResponse = {
  token: string;
  userName: string;
};

/**
 * Unidades possíveis no sistema.
 * - Movements (IN/OUT): CAIXA | PALETT (inteiros)
 * - Simulation: pode usar M2 | KG | CAIXA | PALETT
 */
export type MeasureUnit = "M2" | "CAIXA" | "PALETT" | "KG";

/** Unidades permitidas em movimentações reais (entrada/saída) */
export type MovementUnit = "CAIXA" | "PALETT";

/** ======== Formatos ======== */
export type Format = {
  formatId: string;
  nomeFormato: string;

  pecasPorCaixa: number;
  m2PorCaixa: number;

  caixasPorPalett: number;
  m2PorPalett: number;

  kgPorCaixa: number;
  kgPorPalett: number;
};

/** ======== Produtos ======== */
export type ProductListItem = {
  id: string;
  nameDisplay: string;
  photoUrl?: string | null;
  formatId?: string | null;
  updatedAt?: string | null;

  /**
   * ⚠️ Opcional.
   * No novo backend, GET /products pode não devolver estoque.
   * Estoque real vem em GET /formats/{id}/products e nos responses de movement.
   */
  stockBoxes?: number;
  stockPallets?: number;
  m2Total?: number;
};

/** ======== Tela principal de estoque ======== */
export type StockFormatItem = {
  formatId: string;
  nomeFormato: string;
  m2PorCaixa: number;
  caixasPorPalett: number;
  m2PorPalett: number;
};

export type StockResponse = {
  items: StockFormatItem[];
};

/** GET /formats/{id}/products */
export type FormatProductsResponse = {
  format: {
    formatId: string;
    nomeFormato: string;
    m2PorCaixa: number;
    caixasPorPalett: number;
    m2PorPalett: number;
  };
  products: Array<{
    id: string;
    nameDisplay: string;
    photoUrl?: string | null;
    stockBoxes: number;
    stockPallets: number;
    m2Total?: number;
  }>;
};

/** ======== Movimentações (IN/OUT) ======== */
export type MovementItemInput = {
  unit: MovementUnit;
  quantity: number; // inteiro no frontend
};

export type MovementRequestIn = {
  productId: string;
  items: MovementItemInput[];
};

export type MovementRequestOut = {
  productId: string;
  openPallets?: number; // inteiro (0..N). Se não mandar, backend assume 0.
  items: MovementItemInput[];
};

export type MovementResponse = {
  ok?: boolean;
  productId: string;
  formatId: string;
  stockBoxes: number;
  stockPallets: number;
};

/** ======== Histórico ======== */
export type MovementOperation = "IN" | "OUT" | "OPEN_PALLET";

export type MovementHistoryItem = {
  id: string;
  type: "IN" | "OUT";
  operation?: MovementOperation; // pode vir nulo em versões antigas
  unit?: MeasureUnit;            // em OPEN_PALLET normalmente PALETT, mas depende do backend
  unitNameSnapshot?: string;

  quantityUnit?: number;         // unidade "bruta" do evento
  quantityBoxes?: number;        // novo
  quantityPallets?: number;      // novo

  formatId: string;
  formatNameSnapshot: string;

  userId: string;
  userNameSnapshot: string;

  createdAt: string;
};

export type MovementHistoryResponse = {
  items: MovementHistoryItem[];
  after?: string | null;
};

/** ======== Simulação ======== */
export type SimulationUnit = "M2" | "KG" | "CAIXA" | "PALETT";

export type SimulationRequest = {
  productId: string;
  unit: SimulationUnit;
  quantity: number;
};

export type SimulationResponse = {
  needed: {
    boxes: number;
    palletsSuggested: number;
    boxesRemainingSuggested: number;
    m2Consumed?: number | null;
  };
  available: {
    boxes: number;
    pallets: number;
  };
  hasStock: {
    withoutOpeningPallet: boolean;
    withOpeningPallet: boolean;
  };
};

/** ======== Foto / Relatório ======== */
export type PhotoInitResponse = { uploadUrl: string; blobName: string };
export type PhotoConfirmResponse = { photoUrl: string };

export type ReportResponse = { downloadUrl: string };
