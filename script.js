let currentUser = JSON.parse(localStorage.getItem('ipam_user')||'null');
if(!currentUser){ window.location.href='login.html'; }
function logout(){ localStorage.removeItem('ipam_user'); window.location.href='login.html'; }
let students=JSON.parse(localStorage.getItem('ipam_students')||'[]');
let courses=JSON.parse(localStorage.getItem('ipam_courses')||'[]');
let results=JSON.parse(localStorage.getItem('ipam_results')||'[]');
let attendance=JSON.parse(localStorage.getItem('ipam_att')||'[]');
function save(){localStorage.setItem('ipam_students',JSON.stringify(students));localStorage.setItem('ipam_courses',JSON.stringify(courses));localStorage.setItem('ipam_results',JSON.stringify(results));localStorage.setItem('ipam_att',JSON.stringify(attendance));render();}
function show(id,btn){document.querySelectorAll('.page').forEach(p=>p.classList.add('hidden'));document.getElementById(id).classList.remove('hidden');document.querySelectorAll('.nav-btn').forEach(b=>b.classList.remove('active'));if(btn)btn.classList.add('active');}
function grade(m){if(m>=70)return'A';if(m>=60)return'B';if(m>=50)return'C';if(m>=40)return'D';return'F';}
function points(g){return{'A':4,'B':3,'C':2,'D':1,'F':0}[g]||0;}
function initials(n){return n.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();}
function addStudent(){
  if(currentUser.role=='Student') return alert('Students cannot register students');
  // If Admin picked a year filter, use it as default for new student
  let acad = document.getElementById('sAcadYear').value;
  let s={name:sName.value.trim(),id:sID.value.trim(),fac:sFaculty.value,course:sCourse.value,year:sYear.value,acadYear:acad};
  if(!s.name||!s.id)return alert('Type Name + ID');
  students.unshift(s);sName.value='';sID.value='';save();
  alert('Student registered for '+acad+' ✅');
}
function addCourse(){if(!cStudent.value)return alert('Type Student ID');courses.unshift({sid:cStudent.value,course:cCourse.value});save();}
function addResult(){if(currentUser.role=='Student') return alert('Only Lecturer/Admin can enter results');let m=+rMark.value;if(!rStudent.value)return alert('Type ID + Mark');results.unshift({sid:rStudent.value,course:rCourse.value,mark:m,grade:grade(m)});save();}
function addAttendance(){if(currentUser.role=='Student') return alert('Only Lecturer/Admin can mark attendance');if(!aStudent.value)return alert('Type Student ID');attendance.unshift({sid:aStudent.value,course:aCourse.value,status:aStatus.value,date:new Date().toLocaleDateString()});save();}
function del(type,i){if(currentUser.role=='Student') return alert('Students cannot delete');if(!confirm('Delete?'))return;if(type=='s')students.splice(i,1);if(type=='c')courses.splice(i,1);if(type=='r')results.splice(i,1);if(type=='a')attendance.splice(i,1);save();}
function showSlip(){
  let id=slipID.value.trim(); if(!id) return alert('Type Student ID first');
  let st=students.find(s=>s.id==id);
  let myResults=results.filter(r=>r.sid==id);
  if(!st && myResults.length==0) return alert('No student / no results found for '+id);
  let name=st?st.name:'(Name not registered)'; let prog=st?st.course:'-'; let year=st?st.year:'-'; let acad=st?st.acadYear||'2026/2027':'-';
  let total=0, rows='';
  myResults.forEach(r=>{total+=points(r.grade); rows+=`<tr><td>${r.course}</td><td>${r.mark}</td><td>${r.grade}</td><td>${points(r.grade)}.0</td></tr>`;});
  let gpa=myResults.length?(total/myResults.length).toFixed(2):'0.00';
  slipContent.innerHTML=`<div class="slip-head"><img src="ipam-logo.jpg"><h2>IPAM - University of Sierra Leone</h2><p>Excellence • Professionalism • Innovation | Tower Hill, Freetown</p><h3 style="margin:8px 0 0">OFFICIAL RESULT SLIP</h3><p>${acad} Academic Year</p></div>
  <p><b>Name:</b> ${name}<br><b>ID:</b> ${id}<br><b>Programme:</b> ${prog}<br><b>Year:</b> ${year}<br><b>Academic Year:</b> ${acad}</p>
  <table><tr><th>Course</th><th>Mark</th><th>Grade</th><th>Points</th></tr>${rows||'<tr><td colspan="4">No results yet</td></tr>'}</table>
  <h3 style="text-align:right">GPA: ${gpa} / 4.00</h3>
  <p style="font-size:12px;color:#666">This is a system-generated slip for IPAM. Verify with Registry.</p>
  <div class="no-print" style="display:flex;gap:10px"><button class="primary" style="flex:1" onclick="window.print()">🖨️ Print</button><button class="primary" style="flex:1;background:#666" onclick="slipOverlay.classList.add('hidden')">Close</button></div>`;
  slipOverlay.classList.remove('hidden');
}
function render(){
  if(document.getElementById('welcomeText') && currentUser) document.getElementById('welcomeText').innerText='Welcome back, '+currentUser.role+' ('+currentUser.name+') 👋';
  let isStudent = currentUser.role=='Student';
  let myID = currentUser.id;
  // Academic Year Filter
  let yearFilter = document.getElementById('yearFilter') ? document.getElementById('yearFilter').value : 'All';
  if(document.getElementById('currentYearLabel')) document.getElementById('currentYearLabel').innerText = yearFilter=='All' ? 'All Years' : yearFilter;
  // Keep new student form in sync with filter
  if(document.getElementById('sAcadYear') && yearFilter!='All') document.getElementById('sAcadYear').value = yearFilter;

  if(isStudent){
    let studentForm = document.querySelector('#students .card');
    if(studentForm) studentForm.style.display='none';
    if(document.getElementById('slipID')) document.getElementById('slipID').value=myID;
  }
  let viewStudents = isStudent ? students.filter(s=>s.id==myID) : students;
  // Filter by Academic Year (old students without acadYear = 2026/2027)
  if(yearFilter!='All' && !isStudent){
    viewStudents = viewStudents.filter(s=>(s.acadYear||'2026/2027')==yearFilter);
  }
  let viewCourses = isStudent ? courses.filter(c=>c.sid==myID) : courses;
  let viewResults = isStudent ? results.filter(r=>r.sid==myID) : results;
  let viewAtt = isStudent ? attendance.filter(a=>a.sid==myID) : attendance;
  let q=(document.getElementById('search')?.value||'').toLowerCase();
  let filtered=viewStudents.filter(s=>(s.name+' '+s.id).toLowerCase().includes(q));
  document.getElementById('statStudents').innerText=viewStudents.length;
  document.getElementById('statCourses').innerText=viewCourses.length;
  document.getElementById('statResults').innerText=viewResults.length;
  document.getElementById('statAtt').innerText=viewAtt.length;
  document.getElementById('studentList').innerHTML=filtered.map((s,i)=>`<div class="item"><div style="display:flex;gap:10px;align-items:center"><div class="avatar">${initials(s.name)}</div><div><b>${s.name}</b><br><small>${s.id} • ${s.course} • ${s.year} • <b>${s.acadYear||'2026/2027'}</b></small></div></div>${isStudent?'':`<button class="delete" onclick="del('s',${i})">×</button>`}</div>`).join('')||'No students yet for this year';
  document.getElementById('recentList').innerHTML=viewStudents.slice(0,3).map(s=>`<div class="item"><div><b>${s.name}</b> <small>${s.id}</small></div><span class="badge">${s.acadYear||'2026/2027'}</span></div>`).join('')||'No students yet';
  document.getElementById('courseList').innerHTML=viewCourses.map((c,i)=>`<div class="item"><div><b>${c.sid}</b> - ${c.course}</div>${isStudent?'':`<button class="delete" onclick="del('c',${i})">×</button>`}</div>`).join('')||'No courses yet';
  document.getElementById('resultList').innerHTML=viewResults.map((r,i)=>`<div class="item"><div><b>${r.sid}</b> - ${r.course}<br><small>Mark: ${r.mark}/100</small></div><span class="badge ${r.mark<40?'fail':''}">${r.grade} • ${r.mark}</span></div>`).join('')||'No results yet';
  document.getElementById('attList').innerHTML=viewAtt.map((a,i)=>`<div class="item"><div><b>${a.sid}</b> - ${a.course}<br><small>${a.date}</small></div><span class="badge ${a.status=='Absent'?'absent':''}">${a.status}</span></div>`).join('')||'No attendance yet';
}
render();