$(document).ready(function () {
  let postsTable;
  let postsData = [];

  $('#loader').show();


  postsTable = $('#postsTable').DataTable({
    responsive: true,
    paging: true,
    searching: true,
    ordering: true,
    pageLength: 10,                               
    lengthMenu: [[10, 25, 50, 100], [10, 25, 50, 100]], 
    deferRender: true,
    dom: 'lfrtip'                                
  });


  $.get('https://jsonplaceholder.typicode.com/posts', function (data) {
    postsData = data.slice(0, 100);

    const rows = postsData.map(post => ([
      post.id,
      post.title,
      post.body,
      `
        <button class="viewBtn" data-id="${post.id}">View Comments</button>
        <button class="editBtn" data-id="${post.id}">Edit</button>
        <button class="deleteBtn" data-id="${post.id}">Delete</button>
      `
    ]));

    postsTable.rows.add(rows).draw();
    $('#loader').hide();
  });


  $('#addPostBtn').click(function () {
    Swal.fire({
      title: 'Add New Post',
      html: `
        <input id="title" class="swal2-input" placeholder="Title">
        <textarea id="body" class="swal2-textarea" placeholder="Body"></textarea>
      `,
      confirmButtonText: 'Add',
      preConfirm: () => {
        const title = $('#title').val();
        const body = $('#body').val();
        if (!title || !body) {
          Swal.showValidationMessage("Both fields are required!");
          return false;
        }
        return { title, body };
      }
    }).then(result => {
      if (result.isConfirmed) {
        const newPost = {
          id: postsData.length ? Math.max(...postsData.map(p => p.id)) + 1 : 1,
          title: result.value.title,
          body: result.value.body
        };
        postsData.push(newPost);
        postsTable.row.add([
          newPost.id,
          newPost.title,
          newPost.body,
          `
            <button class="viewBtn" data-id="${newPost.id}">View Comments</button>
            <button class="editBtn" data-id="${newPost.id}">Edit</button>
            <button class="deleteBtn" data-id="${newPost.id}">Delete</button>
          `
        ]).draw(false);
        toastr.success("Post added successfully!");
      }
    });
  });


  $('#postsTable').on('click', '.editBtn', function () {
    const id = $(this).data('id');
    const post = postsData.find(p => p.id == id);
    if (!post) return;

    Swal.fire({
      title: 'Edit Post',
      html: `
        <input id="editTitle" class="swal2-input" value="${post.title}">
        <textarea id="editBody" class="swal2-textarea">${post.body}</textarea>
      `,
      confirmButtonText: 'Save',
      preConfirm: () => {
        const title = $('#editTitle').val();
        const body = $('#editBody').val();
        return { title, body };
      }
    }).then(result => {
      if (result.isConfirmed) {
        post.title = result.value.title;
        post.body = result.value.body;


        const rows = postsData.map(p => ([
          p.id,
          p.title,
          p.body,
          `
            <button class="viewBtn" data-id="${p.id}">View Comments</button>
            <button class="editBtn" data-id="${p.id}">Edit</button>
            <button class="deleteBtn" data-id="${p.id}">Delete</button>
          `
        ]));
        postsTable.clear().rows.add(rows).draw(false);
        toastr.info("Post updated!");
      }
    });
  });


  $('#postsTable').on('click', '.deleteBtn', function () {
    const id = $(this).data('id');
    postsData = postsData.filter(p => p.id != id);

    const rows = postsData.map(p => ([
      p.id,
      p.title,
      p.body,
      `
        <button class="viewBtn" data-id="${p.id}">View Comments</button>
        <button class="editBtn" data-id="${p.id}">Edit</button>
        <button class="deleteBtn" data-id="${p.id}">Delete</button>
      `
    ]));
    postsTable.clear().rows.add(rows).draw(false);
    toastr.error("Post deleted!");
  });

  $('#postsTable').on('click', '.viewBtn', function () {
    const id = $(this).data('id');
    $.get(`https://jsonplaceholder.typicode.com/comments?postId=${id}`, function (comments) {
      $('#commentsList').empty();
      comments.forEach(c => {
        $('#commentsList').append(`<li><b>${c.email}</b>: ${c.body}</li>`);
      });
      toastr.success("Comments loaded!");
    });
  });
});


const body = document.body;
const themeBtn = document.getElementById("theme-toggle");

function applyTheme(theme) {
  body.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  if (themeBtn) themeBtn.textContent = theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
}

const savedTheme = localStorage.getItem("theme") || "light";
applyTheme(savedTheme);

if (themeBtn) {
  themeBtn.addEventListener("click", () => {
    const current = body.getAttribute("data-theme");
    const nextTheme = current === "light" ? "dark" : "light";
    applyTheme(nextTheme);
  });
}
