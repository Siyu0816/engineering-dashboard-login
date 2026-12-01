let currentProfile = null;

(async ()=>{

const {
  data:{session}
}=await window.sb.auth.getSession();

if(!session){

  location.replace('./auth.html?mode=login');
  return;
}

const user=session.user;

const {data:profile}=await window.sb
.from('users')
.select('*')
.eq('id',user.id)
.single();

currentProfile = profile;

if(!profile){

  location.replace('./auth.html');
  return;
}

if(profile.role!=='admin'){

  alert('No permission');

  location.replace('./index.html');
  return;
}

loadUsers();

})();

async function loadUsers(){

const {data, error}=await window.sb
.from('users')
.select('*')
if(error){

    console.error(error);

    return;
}
// .order('email');
data.sort((a,b)=>{

    if(a.status==='pending' && b.status!=='pending') return -1;

    if(a.status!=='pending' && b.status==='pending') return 1;

    return a.email.localeCompare(b.email);

});

const tbody=
document.getElementById('user-list');

tbody.innerHTML='';

const pendingCount =
data.filter(
    x=>x.status==='pending'
).length;

document.getElementById(
    'pending-count'
).innerText =
`Pending: ${pendingCount}`;

data.forEach(row=>{

const tr=document.createElement('tr');

const self =
row.id === currentProfile.id;

tr.innerHTML=`
<td>${row.full_name||''}</td>
<td>${row.email}</td>
<td>${row.department||''}</td>
<td>
<span class="status ${row.status}">
${row.status}
</span>
</td>
<td>${row.role}</td>

<td>

${self ? '' : `
<button class="approve"
onclick="approveUser('${row.id}')">
Approve
</button>

<button class="reject"
onclick="rejectUser('${row.id}')">
Reject
</button>

<button class="disable"
onclick="disableUser('${row.id}')">
Disable
</button>
`}

</td>
`;

tbody.appendChild(tr);

});

}

window.approveUser=
async(id)=>{

await window.sb
.from('users')
.update({
  status:'approved'
})
.eq('id',id);

loadUsers();

};
window.rejectUser=
async(id)=>{

await window.sb
.from('users')
.update({
 status:'rejected'
})
.eq('id',id);

loadUsers();

};
window.disableUser=
async(id)=>{

await window.sb
.from('users')
.update({
 status:'disabled'
})
.eq('id',id);

loadUsers();

};