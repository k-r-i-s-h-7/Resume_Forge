
---

# 🔄 Current Tasks  

### 🎯 Features  

- Export databse to supabase

- Posture recognition

- Interviewer:
   - More human like interaction

### 🏗️ Architecture  


### 💬 Frontend:- 

- **Click instead of hold for recording**

- **More  realistic interviewer**

---
# ✅ Completed  

### 🎯 Features  
- ✅ Database added to the page  
- ✅ Resume Checker (Class + Async + DB integrated)  
- ✅ Frontend connection for all features  
- ✅ Website deployed & working  

### 🏗️ Architecture  
- ✅ Async conversion of Resume Checker  
- ✅ Database integration for Resume Checker  
- ✅ Deployment setup  


### 🔑 Authentication
- ✅Configure OAuth + Database  
- ✅Set up user profiles  
  
### 💬 Resume Chat Webpage 
- ✅Implement basic chat functionality  
- ✅Handle close frames (graceful disconnects)  
- ✅Add ping-pong for real-time interaction  

### ⚙️ Combine Backends
- ✅Break `main.py` into modular components  
- ✅Integrate classes with async  
- ✅Merge backend files  

### 💬 Session Management and Database consistency
  - ✅ Session management (persist sessions across auth + chat)  

### 📄 Resume PDF Input (Interviewer)  
  - ✅ Research best approach for PDF parsing/input  

### 🧑‍💼 **Interviewer Improvements**  
  - ✅Add interview questions  
  - ✅Process data in a DB 
  - ✅Store in redis, Process for ratings


---

# 🔜 Upcoming Tasks  

### 🎯 Features  



### 🏗️ Architecture  

- 🕒 **Asynchronous Processing with Celery**  
  - Set up Celery client & workers  
  - Convert heavy functions into Celery tasks  


- 📑 **Display Generated Resume**  
  - Decide between frontend components vs. PDF viewer  
  - Test dynamic rendering  
---

# 🔹 Core Add-ons to Resume Grading & CV Website

1. **Job Description Matcher**

   * User pastes a job description → your system grades the resume specifically for *that role*.
   * Show “Missing Keywords” and suggest tailored edits.
   * Example output: *“This job requires ‘Kubernetes’ and ‘CI/CD’, but your resume doesn’t mention them.”*

2. **AI Cover Letter Generator**

   * Based on resume + job description → generate a personalized, ATS-friendly cover letter.
   * Can also give **3 variations**: formal, concise, and creative.

3. **LinkedIn Profile Optimizer**

   * Parse user’s LinkedIn → suggest changes aligned with their resume (keywords, headline, about section).
   * Suggest networking strategies: “Reach out to recruiters in X industry.”

4. **Interview Prep AI**

   * Mock interview system that:

     * Asks likely technical + behavioral questions (based on JD).
     * Grades answers (clarity, relevance, confidence).
     * Provides sample “best answers.”
   * Could be text-based or even integrate voice/video later.

---

# 🔹 Next-Level Job Search Support

5. **Job Recommendation Engine**

   * Fetch jobs from APIs (Indeed, LinkedIn, Glassdoor).
   * Match user’s profile + resume to relevant openings.
   * Rank by **fit score** (similar to how ATS matches).

6. **Skill Gap Analyzer + Learning Path**

   * Compare resume vs job market → identify missing skills.
   * Suggest **courses / tutorials / certifications** (Coursera, Udemy, free resources).
   * Example: *“90% of backend dev jobs require Docker; consider learning it.”*

7. **Networking Toolkit**

   * Generate outreach messages for LinkedIn or email:

     * Recruiter outreach
     * Referral requests
     * Thank-you follow-ups

---

# 🔹 Advanced Differentiators

8. **Resume Tailoring Assistant**

   * Instead of one generic resume → create multiple tailored resumes automatically.
   * Each optimized for a specific role (Data Analyst vs Data Scientist).

9. **Portfolio & Project Generator**

   * For devs/designers → auto-generate **project case studies** from GitHub repos, Figma links, or work samples.
   * Publish them into the user’s CV website → acts as a mini portfolio.

10. **Career Tracker Dashboard**

* Track:

  * Number of jobs applied
  * ATS pass rates
  * Resume grades over time
  * Interviews scheduled
* Gamify the process → motivate users to keep improving.

---
