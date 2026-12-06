import type { ProjectDiagramId } from "@/data/projects";
import { ImagenErdDiagram } from "./ImagenErdDiagram";
import { ImagenInfraDiagram } from "./ImagenInfraDiagram";
import { ImagenJobFlowDiagram } from "./ImagenJobFlowDiagram";
import { NemodropInfraDiagram } from "./NemodropInfraDiagram";

/** data/projects.ts 의 다이어그램 id → 그리는 컴포넌트 */
export const projectDiagrams: Record<ProjectDiagramId, () => React.ReactNode> =
  {
    "imagen-infra": ImagenInfraDiagram,
    "imagen-job-flow": ImagenJobFlowDiagram,
    "imagen-erd": ImagenErdDiagram,
    "nemodrop-infra": NemodropInfraDiagram,
  };
