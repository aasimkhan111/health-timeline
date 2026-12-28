import { HealthRecordStore } from '@/types';

export const initialHealthData: HealthRecordStore = {
  patient: {
    name: "Mrs. Shanti Devi",
    relationship: "Mother",
    age: 58,
    gender: "Female",
    bloodGroup: "B+",
    weight: "64 kg",
    chronicConditions: [
      "HER2-Positive Breast Carcinoma (Invasive Ductal Carcinoma)",
      "Type-2 Diabetes Mellitus (Fair Control)",
      "Essential Hypertension (Controlled)",
      "Mild Fatty Liver (Grade 1)"
    ],
    allergies: [
      "Sulfa Drugs / Sulfonamides (Severe Skin Rash)"
    ],
    emergencyContact: {
      name: "Aman Sharma (Son)",
      relation: "Primary Caregiver / Son",
      phone: "+91 98765-43210"
    },
    primaryPhysician: {
      name: "Dr. Rajesh Sharma (MD, Internal Medicine)",
      clinic: "Max Super Speciality Hospital, New Delhi",
      phone: "+91 98110-XXXXX"
    },
    notes: "Patient is undergoing targeted oncology management. Blood pressure, CBC and hepatic panels tracked regularly."
  },
  medications: [
    {
      id: "med-01",
      name: "Tab. Tucatinib (Tukysa) 300 mg",
      dosage: "Two 150 mg Tabs",
      frequency: "Twice daily (Morning & Night)",
      timing: {
        morning: true,
        afternoon: false,
        night: true,
        beforeFood: false
      },
      startDate: "2025-12-20",
      prescribedBy: "Dr. Meera Nambiar",
      reason: "HER2-targeted CNS penetration therapy",
      status: "active"
    },
    {
      id: "med-02",
      name: "Tab. Capecitabine (Xeloda) 1500 mg",
      dosage: "3 Tablets",
      frequency: "Twice daily after food (14 days on, 7 days off)",
      timing: {
        morning: true,
        afternoon: false,
        night: true,
        beforeFood: false
      },
      startDate: "2025-12-20",
      prescribedBy: "Dr. Meera Nambiar",
      reason: "Chemotherapy oral component",
      status: "active"
    },
    {
      id: "med-03",
      name: "Tab. Dexamethasone 4 mg",
      dosage: "1 Tablet",
      frequency: "Twice daily (Taper schedule)",
      timing: {
        morning: true,
        afternoon: false,
        night: true,
        beforeFood: false
      },
      startDate: "2025-12-16",
      prescribedBy: "Dr. T. S. Ahluwalia",
      reason: "Cerebral vasogenic edema reduction",
      status: "active"
    },
    {
      id: "med-04",
      name: "Tab. Glycomet SR 500 mg",
      dosage: "1 Tablet",
      frequency: "Once daily (Night)",
      timing: {
        morning: false,
        afternoon: false,
        night: true,
        beforeFood: false
      },
      startDate: "2023-04-10",
      prescribedBy: "Dr. Rajesh Sharma",
      reason: "Type-2 Diabetes blood glucose control",
      status: "active"
    },
    {
      id: "med-05",
      name: "Tab. Telma 40 mg",
      dosage: "1 Tablet",
      frequency: "Once daily (Morning)",
      timing: {
        morning: true,
        afternoon: false,
        night: false,
        beforeFood: false
      },
      startDate: "2022-09-15",
      prescribedBy: "Dr. Rajesh Sharma",
      reason: "Hypertension / Blood pressure regulation",
      status: "active"
    }
  ],
  reports: [
    {
      id: "rep-biopsy-01",
      title: "Breast Core Biopsy & IHC Biomarker Histopathology Report",
      category: "pathology",
      date: "2024-12-12",
      doctorName: "Dr. Ananya Roy (MD Path)",
      hospitalOrLab: "Onco-Pathology Histopathology Laboratory",
      fileUrl: "/samples/biopsy-report.svg",
      fileType: "image",
      summary: "Invasive Ductal Carcinoma (Grade II Nottingham Score 7/9). HER2/neu positive (Score 3+). ER positive (80%), PR positive (60%). Ki-67 proliferation high at 35%. Candidate for Anti-HER2 targeted monoclonal therapy.",
      keyValues: [
        { label: "HER2/neu", value: "Score 3+ (Positive)", isAbnormal: true },
        { label: "Histology", value: "Invasive Ductal Carcinoma Grade II", isAbnormal: true },
        { label: "ER", value: "80% Positive", isAbnormal: false },
        { label: "PR", value: "60% Positive", isAbnormal: false },
        { label: "Ki-67", value: "35% (High Proliferation)", isAbnormal: true }
      ],
      tags: ["Biopsy", "Pathology", "HER2+", "IDC", "ER", "PR", "IHC", "Breast Cancer"],
      criticalFlags: ["HER2-Positive (Score 3+)", "Invasive Carcinoma"]
    },
    {
      id: "rep-wbrt-01",
      title: "Radiation Oncology Course Summary (WBRT - 5 Cycles)",
      category: "radiology",
      date: "2025-01-25",
      doctorName: "Dr. Vikram Singhal (MD Radiotherapy)",
      hospitalOrLab: "Division of Radiation Oncology & Radiotherapy",
      fileUrl: "/samples/wbrt-radiation-report.svg",
      fileType: "image",
      summary: "Whole Brain Radiotherapy (WBRT) 5 cycles delivered via 6MV LINAC. Total dose 20 Gy in 5 fractions of 4 Gy each. Good clinical tolerance under Dexamethasone & Ondansetron coverage.",
      keyValues: [
        { label: "Total RT Dose", value: "20.0 Gy (5 Fractions)", isAbnormal: false },
        { label: "Modality", value: "TrueBeam LINAC 6MV", isAbnormal: false },
        { label: "Target", value: "Whole Brain Parenchyma", isAbnormal: false },
        { label: "Tolerance", value: "Good (No Grade 3 Neuro-Toxicity)", isAbnormal: false }
      ],
      tags: ["WBRT", "Radiotherapy", "Radiation", "LINAC", "Brain RT", "5 Cycles"],
      criticalFlags: ["Course Completed (20 Gy)"]
    },
    {
      id: "rep-chemo-01",
      title: "Chemotherapy Infusion Protocol (6 Cycles Trastuzumab + Pertuzumab + Paclitaxel)",
      category: "chemo",
      date: "2025-01-26",
      doctorName: "Dr. Meera Nambiar (DM Medical Oncology)",
      hospitalOrLab: "Daycare Medical Oncology Chemotherapy Unit",
      fileUrl: "/samples/chemo-protocol.svg",
      fileType: "image",
      summary: "Completed 6 cycles of dual HER2 blockade with Trastuzumab (Herceptin) + Pertuzumab (Perjeta) + Paclitaxel every 3 weeks. Significant clinical response and primary tumor volume reduction observed.",
      keyValues: [
        { label: "Protocol", value: "THP (Dual Anti-HER2)", isAbnormal: false },
        { label: "Cycles", value: "6 Cycles Administered", isAbnormal: false },
        { label: "ECHO / LVEF", value: "62% (Normal)", isAbnormal: false },
        { label: "Tolerance", value: "Pre-medication tolerated well", isAbnormal: false }
      ],
      tags: ["Chemotherapy", "Trastuzumab", "Pertuzumab", "Paclitaxel", "HER2", "Medical Oncology"],
      criticalFlags: ["Dual HER2 Blockade"]
    },
    {
      id: "rep-petct-01",
      title: "Whole Body 18F-FDG PET-CT Diagnostic Scan",
      category: "radiology",
      date: "2025-04-13",
      doctorName: "Dr. Harshvardhan Joshi (MD, DRM)",
      hospitalOrLab: "Nuclear Medicine & Molecular Imaging Centre",
      fileUrl: "/samples/petct-scan-report.svg",
      fileType: "image",
      summary: "Significant partial metabolic response to neoadjuvant therapy. Right breast primary mass SUVmax decreased markedly from 9.8 to 2.4. Axillary nodes resolved. No distant metastases to lungs, liver, or bones.",
      keyValues: [
        { label: "Primary SUVmax", value: "2.4 (Down from 9.8)", isAbnormal: false },
        { label: "Axillary Nodes", value: "Complete Resolution", isAbnormal: false },
        { label: "Metastases", value: "No Visceral/Bony Mets", isAbnormal: false },
        { label: "Response", value: "Partial Metabolic Response (-75%)", isAbnormal: false }
      ],
      tags: ["PET-CT", "Nuclear Medicine", "FDG", "Staging", "Radiology", "Whole Body"],
      criticalFlags: ["Excellent Partial Response"]
    },
    {
      id: "rep-ctscan-01",
      title: "CECT Scan Chest, Abdomen & Pelvis (Baseline Staging)",
      category: "radiology",
      date: "2025-01-10",
      doctorName: "Dr. Vandana Saxena (MD Radiodiagnosis)",
      hospitalOrLab: "Department of Radiodiagnosis & CT Imaging",
      fileUrl: "/samples/ctscan-report.svg",
      fileType: "image",
      summary: "Baseline contrast-enhanced multi-detector CT. Primary right breast mass (2.4 x 2.1 cm) with enlarged Level I axillary lymph node. Clear lung fields. Grade 1 fatty liver without focal metastases.",
      keyValues: [
        { label: "Primary Mass", value: "2.4 x 2.1 cm (Right Breast)", isAbnormal: true },
        { label: "Axillary Nodes", value: "1.4 cm Enlarged", isAbnormal: true },
        { label: "Lungs", value: "Clear (No Metastasis)", isAbnormal: false },
        { label: "Abdomen", value: "Grade 1 Fatty Liver", isAbnormal: false }
      ],
      tags: ["CT Scan", "CECT", "Chest", "Abdomen", "Pelvis", "Radiology"],
      criticalFlags: ["Axillary Node Involvement"]
    },
    {
      id: "rep-surgical-01",
      title: "Surgical Specimen Slide & Paraffin Block Review Archive",
      category: "pathology",
      date: "2024-12-12",
      doctorName: "Dr. K. N. Rao (MS, MCh Surgical Oncology)",
      hospitalOrLab: "Surgical Pathology Slide & Block Archive",
      fileUrl: "/samples/surgical-pathology.svg",
      fileType: "image",
      summary: "Review of 4 FFPE blocks (A1 to A4) and 8 H&E slides. Cores show high tumor cellularity (>65%). Blocks safely preserved in climate-controlled archive for future NGS and companion testing.",
      keyValues: [
        { label: "Paraffin Blocks", value: "4 FFPE Blocks (A1-A4)", isAbnormal: false },
        { label: "H&E Slides", value: "8 Slides Verified", isAbnormal: false },
        { label: "Tumor Cellularity", value: "> 65% Viable Tumor", isAbnormal: false },
        { label: "Storage", value: "Archived for Molecular Testing", isAbnormal: false }
      ],
      tags: ["Surgical", "Pathology", "Blocks", "Slides", "FFPE", "Biopsy Review"],
      criticalFlags: []
    },
    {
      id: "rep-mri-01",
      title: "3-Tesla Contrast Enhanced Brain MRI (Evaluation of Progression & Edema)",
      category: "radiology",
      date: "2025-12-15",
      doctorName: "Dr. T. S. Ahluwalia (MD, DM Neuro-imaging)",
      hospitalOrLab: "Neuro-Radiology & Advanced MRI Services",
      fileUrl: "/samples/mri-brain-report.svg",
      fileType: "image",
      summary: "Interval progression of right frontal ring-enhancing lesion (18 x 16 mm vs 9 mm) and new 6mm left cerebellar lesion. Marked perilesional vasogenic edema with 3 mm midline shift. Started Dexamethasone.",
      keyValues: [
        { label: "Frontal Lesion", value: "18 x 16 mm (Progression)", isAbnormal: true },
        { label: "Cerebellar Lesion", value: "6 mm (New Enhancing Focus)", isAbnormal: true },
        { label: "Vasogenic Edema", value: "Moderate to Severe", isAbnormal: true },
        { label: "Midline Shift", value: "3 mm", isAbnormal: true }
      ],
      tags: ["MRI", "Brain MRI", "Progression", "Edema", "Neuro-Radiology", "3-Tesla"],
      criticalFlags: ["Intracranial Progression", "Vasogenic Edema"]
    },
    {
      id: "rep-plan-01",
      title: "Multidisciplinary Breast Tumor Board Next Line Treatment Plan",
      category: "plan",
      date: "2025-12-20",
      doctorName: "Dr. Meera Nambiar & Dr. Vikram Singhal",
      hospitalOrLab: "Multidisciplinary Breast Tumor Board",
      fileUrl: "/samples/tumor-board-plan.svg",
      fileType: "image",
      summary: "Consensus recommendation for HER2CLIMB second-line triplet therapy: Tucatinib (300 mg BID) + Capecitabine (1000 mg/m² BID D1-14) + Trastuzumab (6 mg/kg Q3W). Chosen for high blood-brain barrier penetration.",
      keyValues: [
        { label: "Regimen", value: "Tucatinib + Capecitabine + Trastuzumab", isAbnormal: false },
        { label: "Indication", value: "CNS Penetrating HER2 Triplet", isAbnormal: false },
        { label: "Tucatinib Dose", value: "300 mg Oral BID Continuous", isAbnormal: false },
        { label: "Surveillance MRI", value: "Due after 2 cycles (6-8 weeks)", isAbnormal: false }
      ],
      tags: ["Tumor Board", "Treatment Plan", "Tucatinib", "Capecitabine", "Trastuzumab", "Consensus"],
      criticalFlags: ["Next Line Therapy Active"]
    }
  ],
  timeline: [
    {
      id: "evt-01",
      date: "12 Dec 2024",
      dayLabel: "Day 0",
      title: "Breast Biopsy",
      eventType: "procedure",
      categoryTag: "surgical",
      colorTheme: "purple",
      doctorName: "Dr. Ananya Roy",
      specialty: "Pathology",
      hospitalOrClinic: "Onco-Pathology Laboratory",
      symptoms: "Palpable painless breast lump in right upper quadrant.",
      diagnosis: "Invasive Ductal Carcinoma (HER2+ Score 3+, ER+, PR+).",
      adviceNotes: "Biopsy done for HER2+ breast cancer diagnosis.",
      prescriptionsGiven: [],
      attachedReportIds: ["rep-biopsy-01"],
      reportButtonLabel: "Reports (3)"
    },
    {
      id: "evt-02",
      date: "13 Jan 2025",
      dayLabel: "Day 32",
      title: "WBRT (Whole Brain Radiotherapy)",
      eventType: "procedure",
      categoryTag: "radiology",
      colorTheme: "mint",
      doctorName: "Dr. Vikram Singhal",
      specialty: "Radiology",
      hospitalOrClinic: "Division of Radiation Oncology",
      symptoms: "Pre-chemo radiation planning.",
      diagnosis: "Whole Brain Radiotherapy 5 fractions (20 Gy total).",
      adviceNotes: "5 cycles (13 Jan – 25 Jan 2025)",
      prescriptionsGiven: ["Dexamethasone 4mg", "Ondansetron 8mg"],
      attachedReportIds: ["rep-wbrt-01"],
      reportButtonLabel: "Reports (5)"
    },
    {
      id: "evt-03",
      date: "26 Jan 2025",
      dayLabel: "Day 45",
      title: "Chemotherapy",
      eventType: "procedure",
      categoryTag: "chemo",
      colorTheme: "pink",
      doctorName: "Dr. Meera Nambiar",
      specialty: "Medical Oncology",
      hospitalOrClinic: "Daycare Medical Oncology Unit",
      symptoms: "Post-radiation systemic therapy initiation.",
      diagnosis: "Dual HER2 monoclonal antibody targeted chemotherapy.",
      adviceNotes: "6 cycles (Trastuzumab + Pertuzumab + Paclitaxel)",
      prescriptionsGiven: ["Inj. Trastuzumab", "Inj. Pertuzumab", "Inj. Paclitaxel"],
      attachedReportIds: ["rep-chemo-01"],
      reportButtonLabel: "Reports (8)"
    },
    {
      id: "evt-04",
      date: "13 Apr 2025",
      dayLabel: "Day 92",
      title: "PET-CT",
      eventType: "lab_test",
      categoryTag: "radiology",
      colorTheme: "blue",
      doctorName: "Dr. Harshvardhan Joshi",
      specialty: "Radiology",
      hospitalOrClinic: "Nuclear Medicine & Molecular Imaging",
      symptoms: "Routine interim treatment response check.",
      diagnosis: "Partial metabolic response with 75% SUVmax drop.",
      adviceNotes: "Whole body PET-CT",
      prescriptionsGiven: [],
      attachedReportIds: ["rep-petct-01"],
      reportButtonLabel: "Reports (4)"
    },
    {
      id: "evt-05",
      date: "10 Jan 2025",
      dayLabel: "Day 27",
      title: "CT Scan",
      eventType: "lab_test",
      categoryTag: "radiology",
      colorTheme: "cyan",
      doctorName: "Dr. Vandana Saxena",
      specialty: "Radiology",
      hospitalOrClinic: "Department of Radiodiagnosis",
      symptoms: "Baseline whole body staging ahead of therapy.",
      diagnosis: "CECT Chest, Abdomen and Pelvis.",
      adviceNotes: "CT Scan (Chest/Abdomen/Pelvis)",
      prescriptionsGiven: [],
      attachedReportIds: ["rep-ctscan-01"],
      reportButtonLabel: "Reports (6)"
    },
    {
      id: "evt-06",
      date: "12 Dec 2024",
      dayLabel: "Day 0",
      title: "Surgical / Pathology",
      eventType: "consultation",
      categoryTag: "surgical",
      colorTheme: "lavender",
      doctorName: "Dr. K. N. Rao",
      specialty: "Surgery",
      hospitalOrClinic: "Division of Breast Surgical Pathology",
      symptoms: "Specimen paraffin blocks and slide examination.",
      diagnosis: "4 FFPE Blocks archived for molecular NGS profiling.",
      adviceNotes: "Slides and Blocks",
      prescriptionsGiven: [],
      attachedReportIds: ["rep-surgical-01"],
      reportButtonLabel: "Reports (4)"
    },
    {
      id: "evt-07",
      date: "15 Dec 2025",
      dayLabel: "Day 708",
      title: "MRI",
      eventType: "lab_test",
      categoryTag: "radiology",
      colorTheme: "rose",
      doctorName: "Dr. T. S. Ahluwalia",
      specialty: "Radiology",
      hospitalOrClinic: "Neuro-Radiology & Advanced MRI Services",
      symptoms: "Headache, intermittent dizziness at 2-year mark.",
      diagnosis: "Intracranial recurrence with perilesional vasogenic edema.",
      adviceNotes: "Brain MRI – Progression and edema",
      prescriptionsGiven: ["Tab Dexamethasone 4mg TID"],
      attachedReportIds: ["rep-mri-01"],
      reportButtonLabel: "Reports (7)"
    },
    {
      id: "evt-08",
      date: "Dec 2025",
      dayLabel: "Day 730+",
      title: "Next Treatment Plan",
      eventType: "consultation",
      categoryTag: "chemo",
      colorTheme: "amber",
      doctorName: "Dr. Meera Nambiar",
      specialty: "Medical Oncology",
      hospitalOrClinic: "Multidisciplinary Breast Tumor Board",
      symptoms: "Next line therapy consensus review.",
      diagnosis: "HER2CLIMB Triplet Regimen recommended.",
      adviceNotes: "Tucatinib + Capecitabine + Trastuzumab (Suggested)",
      prescriptionsGiven: ["Tab. Tucatinib 300mg BID", "Tab. Capecitabine 1000mg/m² BID", "Inj. Trastuzumab 6mg/kg Q3W"],
      attachedReportIds: ["rep-plan-01"],
      reportButtonLabel: "Plan / Notes"
    }
  ],
  lastUpdated: "2025-12-20T12:00:00.000Z"
};
