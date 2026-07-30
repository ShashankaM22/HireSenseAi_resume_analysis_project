import io
from datetime import datetime
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch

def generate_pdf_report(analysis: dict, filename: str) -> bytes:
    """
    Generates a professional corporate PDF report of the ATS analysis using ReportLab.
    Returns the raw PDF bytes.
    """
    buffer = io.BytesIO()
    
    # Page setup
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=54,
        leftMargin=54,
        topMargin=54,
        bottomMargin=54
    )
    
    styles = getSampleStyleSheet()
    
    # Custom colors
    primary_color = colors.HexColor("#4f46e5")    # Indigo
    text_color = colors.HexColor("#1e293b")       # Charcoal
    border_color = colors.HexColor("#cbd5e1")     # Light gray
    accent_red = colors.HexColor("#e11d48")       # Rose red
    accent_green = colors.HexColor("#10b981")     # Emerald green
    
    styles['Normal'].textColor = text_color
    styles['Normal'].fontSize = 10
    styles['Normal'].leading = 14
    
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=22,
        leading=26,
        textColor=primary_color,
        spaceAfter=15
    )
    
    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=primary_color,
        spaceBefore=14,
        spaceAfter=8,
        keepWithNext=True
    )
    
    bold_body = ParagraphStyle(
        'BoldBody',
        parent=styles['Normal'],
        fontName='Helvetica-Bold'
    )
    
    meta_label_style = ParagraphStyle(
        'MetaLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        textColor=primary_color,
        fontSize=10,
        leading=14
    )
    
    story = []
    
    # Report Header
    story.append(Paragraph("HireSense AI &mdash; ATS Resume Analysis Report", title_style))
    
    # Metadata Block
    analysis_date = datetime.now().strftime("%B %d, %Y")
    
    ats_score = int(analysis.get("ats_score", 0))
    rating = "Needs Improvement"
    rating_color = accent_red
    if ats_score >= 90:
        rating = "Outstanding Match"
        rating_color = accent_green
    elif ats_score >= 80:
        rating = "Excellent Match"
        rating_color = accent_green
    elif ats_score >= 70:
        rating = "Good Match"
        rating_color = primary_color
    elif ats_score >= 60:
        rating = "Moderate Match"
        rating_color = colors.HexColor("#d97706")
        
    rating_para = Paragraph(f"<font color='{rating_color.hexval()}'><b>{ats_score}% ({rating})</b></font>", styles['Normal'])
    
    meta_data = [
        [Paragraph("Resume Filename:", meta_label_style), Paragraph(filename, styles['Normal'])],
        [Paragraph("Analysis Date:", meta_label_style), Paragraph(analysis_date, styles['Normal'])],
        [Paragraph("Overall ATS Score:", meta_label_style), rating_para]
    ]
    
    meta_table = Table(meta_data, colWidths=[2.0 * inch, 5.0 * inch])
    meta_table.setStyle(TableStyle([
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ('BOTTOMPADDING', (0,0), (-1,-1), 5),
        ('TOPPADDING', (0,0), (-1,-1), 5),
        ('LINEBELOW', (0,0), (-1,-1), 0.5, colors.HexColor("#f1f5f9")),
    ]))
    story.append(meta_table)
    story.append(Spacer(1, 15))
    
    # Professional Summary
    story.append(Paragraph("Professional Summary", section_heading))
    summary_text = analysis.get("professional_summary", "No summary generated.")
    story.append(Paragraph(summary_text, styles['Normal']))
    
    # Why this ATS Score?
    story.append(Paragraph("Why this ATS Score?", section_heading))
    explanation_text = analysis.get("ats_explanation", "No explanation generated.")
    story.append(Paragraph(explanation_text, styles['Normal']))
    
    # Key Strengths
    story.append(Paragraph("Key Strengths", section_heading))
    strengths = analysis.get("strengths", [])
    for strength in strengths:
        bullet_text = f"&bull; {strength}"
        story.append(Paragraph(bullet_text, styles['Normal']))
    if not strengths:
        story.append(Paragraph("No strengths identified.", styles['Normal']))
        
    # Matched Skills
    story.append(Paragraph("Matched Skills", section_heading))
    matched_skills = analysis.get("matched_skills", [])
    matched_skills_text = ", ".join(matched_skills) if matched_skills else "None"
    story.append(Paragraph(matched_skills_text, styles['Normal']))
    
    # Missing Skills
    story.append(Paragraph("Missing Skills", section_heading))
    missing_skills = analysis.get("missing_skills", [])
    missing_skills_text = ", ".join(missing_skills) if missing_skills else "None"
    story.append(Paragraph(missing_skills_text, styles['Normal']))
    
    # Skills Comparison Grid
    story.append(Paragraph("Skills Match Comparison Table", section_heading))
    unique_skills = sorted(list(set(matched_skills + missing_skills)))
    if unique_skills:
        grid_data = [[Paragraph("<b>Required Technology / Skill</b>", bold_body), Paragraph("<b>Match Status</b>", bold_body)]]
        for skill in unique_skills:
            status = f"<font color='{accent_green.hexval()}'><b>Matched</b></font>" if skill in matched_skills else f"<font color='{accent_red.hexval()}'><b>Missing</b></font>"
            grid_data.append([Paragraph(skill, styles['Normal']), Paragraph(status, styles['Normal'])])
            
        comparison_table = Table(grid_data, colWidths=[3.5 * inch, 3.5 * inch])
        comparison_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f8fafc")),
            ('ALIGN', (0,0), (-1,-1), 'LEFT'),
            ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
            ('BOTTOMPADDING', (0,0), (-1,-1), 4),
            ('TOPPADDING', (0,0), (-1,-1), 4),
            ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ]))
        story.append(comparison_table)
    else:
        story.append(Paragraph("No skills comparison data available.", styles['Normal']))
        
    # Suggestions
    story.append(Paragraph("Optimization Suggestions", section_heading))
    suggestions = analysis.get("suggestions", [])
    for idx, suggestion in enumerate(suggestions):
        step_text = f"<b>{idx + 1}.</b> {suggestion}"
        story.append(Paragraph(step_text, styles['Normal']))
    if not suggestions:
        story.append(Paragraph("No suggestions generated.", styles['Normal']))
        
    # Tailored Interview Questions
    story.append(Paragraph("Tailored Interview Questions", section_heading))
    questions = analysis.get("interview_questions", [])
    for idx, question in enumerate(questions):
        q_text = f"<b>Question {idx + 1}:</b> \"{question}\""
        story.append(Paragraph(q_text, styles['Normal']))
        story.append(Spacer(1, 2))
    if not questions:
        story.append(Paragraph("No interview questions generated.", styles['Normal']))
        
    # Build PDF Document
    doc.build(story)
    
    buffer.seek(0)
    pdf_bytes = buffer.getvalue()
    buffer.close()
    return pdf_bytes
