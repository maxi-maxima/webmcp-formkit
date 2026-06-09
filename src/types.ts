export type Severity = "error" | "warning" | "info";

export interface FieldDescription {
  name: string;
  type: string;
  label?: string;
  required: boolean;
  description?: string;
}

export interface FormTool {
  index: number;
  selector: string;
  action?: string;
  method?: string;
  name: string;
  description: string;
  fields: FieldDescription[];
}

export interface Finding {
  severity: Severity;
  code: string;
  message: string;
  file: string;
  selector?: string;
}

export interface AnalysisResult {
  file: string;
  forms: FormTool[];
  findings: Finding[];
  updatedHtml?: string;
}

export interface ProjectReport {
  files: AnalysisResult[];
  totals: {
    files: number;
    forms: number;
    errors: number;
    warnings: number;
    info: number;
  };
}

export interface AnalyzeOptions {
  inject?: boolean;
}
