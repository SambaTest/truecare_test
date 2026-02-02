
# Data for SEO Strategies across Andhra Pradesh and Telangana

# High Volume Keywords related to Finance, Chits, and Investment
SEO_KEYWORDS = [
    "Registered Chit Funds", "Government Approved Chits", "Safe Chit Funds", 
    "High Returns Investment", "Daily Finance Options", "Monthly Chit Plans",
    "Best Chit Funds in Hyderabad", "Secure Savings Schemes", "Business Loans Alternatives",
    "Gold Savings Plans", "Chit Fund Scheme", "Kapil Chits", "Margadarsi Chits Alternatives",
    "Shriram Chits Competitors", "Chit Fund Act 1982 Compliant", "Trusted Chits",
    "Guntur Chit Funds", "Vijayawada Finance", "Warangal Investment Plans",
    "Small Business Finance", "Education Savings Plan", "Wedding Fund Planning",
    "Chit Fund Auction", "Lowest Bid Chits"
]

# Telugu Transliterated Keywords (High Intent)
TELUGU_KEYWORDS = [
    "Chitti Paata", "Nammakamaina Chit Funds", "Thakkuva Vaddi Loans", 
    "Safe Investment Telugu", "Chit Fund Lo Dabbu", "Kapil Chits Schemes",
    "Andhra Telangana Chits", "Rojuvari Chitti", "Nelavari Podupu"
]

# Districts of Telangana (33)
TELANGANA_DISTRICTS = [
    "Adilabad", "Bhadradri-Kothagudem", "Hanumakonda", "Hyderabad", "Jagtial", "Jangaon",
    "Jayashankar Bhupalpally", "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam",
    "Kumuram Bheem Asifabad", "Mahabubabad", "Mahabubnagar", "Mancherial", "Medak",
    "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool", "Nalgonda", "Narayanpet", "Nirmal",
    "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Ranga Reddy", "Sangareddy", 
    "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal", "Yadadri Bhuvanagiri"
]

# Districts of Andhra Pradesh (26+)
AP_DISTRICTS = [
    "Alluri Sitharama Raju", "Anakapalli", "Anantapur", "Annamayya", "Bapatla", 
    "Chittoor", "Dr. B.R. Ambedkar Konaseema", "East Godavari", "Eluru", "Guntur", 
    "Kakinada", "Krishna", "Kurnool", "Nandyal", "NTR District", "Palnadu", 
    "Parvathipuram Manyam", "Prakasam", "Sri Potti Sriramulu Nellore", 
    "Sri Sathya Sai", "Srikakulam", "Tirupati", "Visakhapatnam", 
    "Vizianagaram", "West Godavari", "YSR Kadapa"
]

def get_combined_keywords():
    """Returns a comma-separated string of all keywords."""
    return ", ".join(SEO_KEYWORDS + TELUGU_KEYWORDS)

def get_all_districts():
    """Returns a list of all districts sorted alphabetically."""
    return sorted(TELANGANA_DISTRICTS + AP_DISTRICTS)
