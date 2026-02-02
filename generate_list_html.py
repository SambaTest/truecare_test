"""
Script to generate the new list-based Chit Plans HTML
"""

# Define all plans with their data
plans = [
    {"value": "₹2 Crore", "title": "Mega Group", "duration": "50", "emi": "₹2,60,000 - ₹4,00,000", "takehome": "₹1.20Cr - ₹1.90Cr", "data_value": "20000000", "type": "premium"},
    {"value": "₹1 Crore", "title": "Elite Plan", "duration": "50", "emi": "₹1,30,000 - ₹2,00,000", "takehome": "₹60L - ₹95L", "data_value": "10000000", "type": "premium"},
    {"value": "₹50 Lakh", "title": "Wealth Builder", "duration": "50", "emi": "₹65,000 - ₹1,00,000", "takehome": "₹30L - ₹47.5L", "data_value": "5000000", "type": ""},
    {"value": "₹30 Lakh", "title": "Growth Pro", "duration": "50", "emi": "₹39,000 - ₹60,000", "takehome": "₹18L - ₹28.5L", "data_value": "3000000", "type": ""},
    {"value": "₹30 Lakh", "title": "Growth Pro Fast", "duration": "30", "emi": "₹75,000 - ₹1,00,000", "takehome": "₹21L - ₹28.5L", "data_value": "3000000", "type": "popular"},
    {"value": "₹25 Lakh", "title": "Business Builder", "duration": "50", "emi": "₹32,500 - ₹50,000", "takehome": "₹15L - ₹23.75L", "data_value": "2500000", "type": ""},
    {"value": "₹25 Lakh", "title": "Business Builder Fast", "duration": "30", "emi": "₹62,500 - ₹83,334", "takehome": "₹17.5L - ₹23.75L", "data_value": "2500000", "type": ""},
    {"value": "₹20 Lakh", "title": "Aspire Pro", "duration": "50", "emi": "₹26,000 - ₹40,000", "takehome": "₹12L - ₹19L", "data_value": "2000000", "type": ""},
    {"value": "₹20 Lakh", "title": "Aspire Pro Fast", "duration": "40", "emi": "₹35,000 - ₹50,000", "takehome": "₹13L - ₹19L", "data_value": "2000000", "type": ""},
    {"value": "₹15 Lakh", "title": "Achiever Plan", "duration": "50", "emi": "₹19,500 - ₹30,000", "takehome": "₹9L - ₹14.25L", "data_value": "1500000", "type": ""},
    {"value": "₹15 Lakh", "title": "Achiever Plan Fast", "duration": "30", "emi": "₹37,500 - ₹50,000", "takehome": "₹10.5L - ₹14.25L", "data_value": "1500000", "type": ""},
    {"value": "₹10 Lakh", "title": "Dream Starter", "duration": "50", "emi": "₹13,200 - ₹20,000", "takehome": "₹6L - ₹9.4L", "data_value": "1000000", "type": ""},
    {"value": "₹10 Lakh", "title": "Dream Starter Fast", "duration": "40", "emi": "₹17,500 - ₹25,000", "takehome": "₹6.5L - ₹9.5L", "data_value": "1000000", "type": ""},
    {"value": "₹6 Lakh", "title": "Super Saver", "duration": "30", "emi": "₹15,000 - ₹20,000", "takehome": "₹4.2L - ₹5.7L", "data_value": "600000", "type": ""},
    {"value": "₹5 Lakh", "title": "Savings Plus", "duration": "50", "emi": "₹6,600 - ₹10,000", "takehome": "₹3L - ₹4.7L", "data_value": "500000", "type": "popular"},
    {"value": "₹5 Lakh", "title": "Savings Fast", "duration": "40", "emi": "₹8,750 - ₹12,500", "takehome": "₹3.25L - ₹4.75L", "data_value": "500000", "type": ""},
    {"value": "₹5 Lakh", "title": "Quick Saver", "duration": "25", "emi": "₹15,000 - ₹20,000", "takehome": "₹3.5L - ₹4.75L", "data_value": "500000", "type": ""},
    {"value": "₹3 Lakh", "title": "Smart Start", "duration": "50", "emi": "₹4,020 - ₹6,000", "takehome": "₹1.8L - ₹2.79L", "data_value": "300000", "type": ""},
    {"value": "₹3 Lakh", "title": "Smart Start Fast", "duration": "30", "emi": "₹7,500 - ₹10,000", "takehome": "₹2.1L - ₹2.85L", "data_value": "300000", "type": ""},
    {"value": "₹2 Lakh", "title": "Micro Saver", "duration": "50", "emi": "₹2,680 - ₹4,000", "takehome": "₹1.2L - ₹1.86L", "data_value": "200000", "type": ""},
    {"value": "₹2 Lakh", "title": "Micro Saver Fast", "duration": "40", "emi": "₹3,550 - ₹5,000", "takehome": "₹1.3L - ₹1.88L", "data_value": "200000", "type": ""},
    {"value": "₹1 Lakh", "title": "Basic Saver", "duration": "50", "emi": "₹1,340 - ₹2,000", "takehome": "₹60K - ₹93K", "data_value": "100000", "type": ""},
    {"value": "₹1 Lakh", "title": "Basic Saver Fast", "duration": "40", "emi": "₹1,775 - ₹2,500", "takehome": "₹65K - ₹94K", "data_value": "100000", "type": ""},
    {"value": "₹1 Lakh", "title": "Mini Saver", "duration": "25", "emi": "₹3,000 - ₹4,000", "takehome": "₹70K - ₹95K", "data_value": "100000", "type": ""},
]

# Generate HTML
html_rows = []
for p in plans:
    row_class = "chit-plan-row"
    if p["type"]:
        row_class += f" {p['type']}"
    
    html_rows.append(f'''            <div class="{row_class}" data-duration="{p['duration']}" data-value="{p['data_value']}">
                <div class="plan-row-amount">{p['value']}</div>
                <div class="plan-row-title"><strong>{p['title']}</strong><small>{p['duration']} months</small></div>
                <div class="plan-row-emi"><span>Monthly EMI</span><strong>{p['emi']}</strong></div>
                <div class="plan-row-takehome"><span>Take Home</span><strong>{p['takehome']}</strong></div>
                <div class="plan-row-action"><button class="btn-interest" onclick="openEnquiryModal('{p['value']} - {p['duration']} months')">I'm Interested</button></div>
            </div>''')

# Full section
full_html = '''        <!-- Plans List View -->
        <div class="chit-plans-list" id="plansGrid">
            <!-- Header Row -->
            <div class="chit-plans-list-header">
                <span>Chit Value</span>
                <span>Plan Name</span>
                <span>Monthly EMI</span>
                <span>Take Home</span>
                <span>Action</span>
            </div>
''' + "\n".join(html_rows) + '''
        </div>'''

print(full_html)
