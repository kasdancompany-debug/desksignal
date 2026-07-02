export type {
  DealershipConsultation,
  ConsultantRecommendation,
  ConsultantAnalysisSection,
  ConsultantActionType,
  ConsultantCategory,
  ConsultantPriority,
  ConsultantHealth,
} from "./types";
export { ACTION_LABELS } from "./types";
export { generateDealershipConsultation } from "./recommendations";
export { gatherConsultantData } from "./analyze";
