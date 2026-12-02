(async()=>{

const {
  data:{session}
}
= await window.sb.auth.getSession();

if(!session){

  location.replace(
      './auth.html?mode=login'
  );

  return;
}

const user = session.user;

const {data:profile}
= await window.sb
    .from('users')
    .select('*')
    .eq('id',user.id)
    .single();

document.getElementById(
    'profile-name'
).textContent =
    profile.full_name || '';

document.getElementById(
    'profile-email'
).textContent =
    profile.email || '';

document.getElementById(
    'profile-department'
).textContent =
    profile.department || '';

document.getElementById(
    'profile-role'
).textContent =
    profile.role || '';

document.getElementById(
    'profile-status'
).textContent =
    profile.status || '';

document.getElementById(
    'profile-created'
).textContent =
    new Date(
      profile.created_at
    ).toLocaleDateString();

if(
  profile.role === 'admin'
){

   document.getElementById(
       'admin-section'
   ).hidden = false;

   await loadMembers();

}

function renderRoleButtons(user){

    if(user.id === profile.id){

        return 'Current User';
    }

    if(profile.role !== 'superadmin'){

        return '-';
    }

    if(user.role === 'member'){

        return `
        <button
        onclick="makeAdmin('${user.id}')">

        Promote Admin

        </button>
        `;
    }

    if(user.role === 'admin'){

        return `
        <button
        onclick="makeMember('${user.id}')">

        Demote Member

        </button>
        `;
    }

    return '';
}

function renderStatusButtons(user){

    if(user.id === profile.id){

        return 'Current User';
    }

    if(user.status === 'pending'){

        return `
        <button
        onclick="approveUser('${user.id}')">

        Approve

        </button>

        <button
        onclick="disableUser('${user.id}')">

        Reject

        </button>
        `;
    }

    if(user.status === 'approved'){

        return `
        <button
        onclick="disableUser('${user.id}')">

        Disable

        </button>
        `;
    }

    if(user.status === 'disabled'){

        return `
        <button
        onclick="approveUser('${user.id}')">

        Enable

        </button>
        `;
    }

    return '';
}

async function loadMembers(){

    const {
      data: users,
      error
    } = await window.sb
      .from('users')
      .select('*')
      .order(
        'created_at',
        {
          ascending:false
        }
      );

    if(error){

        console.error(error);

        return;
    }

    const summary =
      document.getElementById(
        'member-summary'
      );

    summary.textContent =
      `${users.length} 位成员 · ${
          users.filter(
            x=>x.status==='pending'
          ).length
      } 位待审核`;

    const tbody =
      document.getElementById(
         'member-list'
      );

    tbody.innerHTML='';

    users.forEach(user=>{

      const tr =
        document.createElement('tr');

      // tr.innerHTML = `
      // <td>${user.full_name||''}</td>
      // <td>${user.department||''}</td>
      // <td>${user.role||''}</td>
      // <td>${user.status||''}</td>
      // <td>

      // <button
      // onclick="approveUser('${user.id}')">

      // Approve

      // </button>

      // </td>
      // `;

      tr.innerHTML = `

      <td>${user.full_name || ''}</td>

      <td>${user.department || ''}</td>

      <td>${user.role}</td>

      <td>

      ${renderRoleButtons(user)}

      </td>

      <td>${user.status}</td>

      <td>

      ${renderStatusButtons(user)}

      </td>

      `;


      tbody.appendChild(tr);

    });

}

window.approveUser =
async(id)=>{

    await window.sb
      .from('users')
      .update({
         status:'approved'
      })
      .eq('id',id);

    loadMembers();

};

window.disableUser =
async(id)=>{

    await window.sb
      .from('users')
      .update({
          status:'disabled'
      })
      .eq('id',id);

    loadMembers();

};

window.makeAdmin =
async(id)=>{

    await window.sb
      .from('users')
      .update({
          role:'admin'
      })
      .eq('id',id);

    loadMembers();

};

window.makeMember =
async(id)=>{

    await window.sb
      .from('users')
      .update({
          role:'member'
      })
      .eq('id',id);

    loadMembers();

};


})();