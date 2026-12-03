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
    ||
    profile.role === 'superadmin'
){

   document.getElementById(
       'admin-section'
   ).hidden = false;

   await loadMembers();

}

function renderRoleButtons(user){

    // 不允许修改自己

    if(user.id === profile.id){

        return 'Current User';
    }

    // superadmin

    if(profile.role === 'superadmin'){

        if(user.role === 'member'){

            return `
            <button
            class="member-action role-admin"
            onclick="makeAdmin('${user.id}')">

            Promote Admin

            </button>
            `;
        }

        if(user.role === 'admin'){

            return `
            <button
            class="member-action role-member"
            onclick="makeMember('${user.id}')">

            Demote Member

            </button>
            `;
        }

        if(user.role === 'superadmin'){

            return '-';
        }

    }

    // admin

    if(profile.role === 'admin'){

        if(user.role === 'member'){

            return `
            <button
            class="member-action role-admin"
            onclick="makeAdmin('${user.id}')">

            Promote Admin

            </button>
            `;
        }

        return '-';
    }

    return '-';

}

function renderStatusButtons(user){

    if(user.id === profile.id){

        return 'Current User';
    }

    // admin不能管理其它admin

    if(
        profile.role === 'admin' &&
        user.role !== 'member'
    ){

        return '-';
    }

    return `

    <button
    class="member-action approve-btn"
    onclick="approveUser('${user.id}')">

    Approve

    </button>

    <button
    class="member-action reject-btn"
    onclick="rejectUser('${user.id}')">

    Reject

    </button>

    <button
    class="member-action disable-btn"
    onclick="disableUser('${user.id}')">

    Disable

    </button>

    `;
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

    // console.log('users=', users);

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

      <td>

        <span
        class="status-badge
        status-${user.status}">

        ${user.status}

        </span>

        </td>

      <td>

      ${renderStatusButtons(user)}

      </td>

      `;


      tbody.appendChild(tr);

    });

}

// window.approveUser =
// async(id)=>{

//     await window.sb
//       .from('users')
//       .update({
//          status:'approved'
//       })
//       .eq('id',id);
window.approveUser =
async(id)=>{

    const {
      data: targetUser,
      error
    } = await window.sb
        .from('users')
        .select('*')
        .eq('id',id)
        .single();

    if(error){

        console.error(error);

        return;
    }
    await window.sb
        .from('users')
        .update({
            status:'approved'
        })
        .eq('id',id);
    const {
        data:{session}
        } = await window.sb.auth.getSession();

        await fetch(
        'https://ipygvyelqcbmvdxwerkh.supabase.co/functions/v1/resend-email',
        {
            method:'POST',

            headers:{

                'Content-Type':
                'application/json',

                'Authorization':
                `Bearer ${session.access_token}`

            },

            body:JSON.stringify({

                email:
                    targetUser.email,

                name:
                    targetUser.full_name

            })

        });

    await loadMembers();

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

window.rejectUser =
async(id)=>{

    await window.sb
      .from('users')
      .update({
          status:'rejected'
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