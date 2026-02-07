import axios from "axios";

// Currently using the Webhook URL, proxied via /api/n8n
const WEBHOOK_URL = "/api/n8n/webhook/analyze-policy";

export interface AnalysisResult {
  [key: string]: string; // Since the key is dynamic text right now
}

export const analyzePolicy = async (
  file: File,
  universityName: string,
): Promise<string> => {
  const formData = new FormData();
  // Matching the exact field names from inspection:
  // "formFields.values[0].file" and "formFields.values[1].universityName" were likely inferred
  // but looking at usage, typically n8n Form Trigger uses the field name property.
  // The inspection showed inputs with titles relating to formFields.
  // I will use 'file' and 'name' or just 'universityName' based on standard practice first.
  // Actually, let's use the field names commonly found in n8n forms: usually customizable.
  // Based on "University Name" label, the field name is likely "field-0" or "universityName".
  // Let's assume standard names for now and refine if needed.

  // Inspection Log Review:
  // Trigger has 'File' and 'University Name'.
  // Often n8n defaults to `field-0`, `field-1` unless renamed.
  // I'll assume they were renamed to `file` and `universityName` for clarity,
  // or I'll try to find out by error.

  formData.append("file", file);
  formData.append("universityName", universityName); // Using explicit name for v7 workflow
  formData.append("text", universityName); // Fallback for various n8n configurations

  // BUT wait, looking at the inspection, the input titles were like `formFields.values[0]...`
  // I'll try sending `file` and `field-0` or generic names if fails.
  // Actually, I'll check my "fieldData" from inspection again.
  // It didn't output specific custom names.
  // I'll try to use the labels as keys if I can't confirm.
  // For n8n Form trigger, the keys are usually the field names set in the node.
  // If I can't see them, I'll guess 'file' and 'text'.

  try {
    // Append universityName as a query parameter because multipart/form-data body parsing in n8n can be fickle with binary
    const urlWithParams = `${WEBHOOK_URL}?universityName=${encodeURIComponent(universityName)}`;

    const response = await axios.post(urlWithParams, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    // If it returns HTML (as expected for Form trigger), we need to parse or warn.
    if (
      typeof response.data === "string" &&
      response.data.includes("<!DOCTYPE html>")
    ) {
      console.warn("Received HTML response from n8n Form Trigger");
      throw new Error(
        "The n8n workflow returned a web page instead of data. Please change the trigger node to a 'Webhook' node.",
      );
    }

    // If it returns JSON (if changed to Webhook)
    return JSON.stringify(response.data);
  } catch (error: any) {
    if (error.response?.status === 404) {
      throw new Error(
        "Workflow not found. Check if the workflow is active or URL is correct.",
      );
    }
    throw error;
  }
};
