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

}

})();