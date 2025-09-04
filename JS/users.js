$(document).ready(function () {
  let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
  $.get("https://jsonplaceholder.typicode.com/users", function (users) {
    const table = $('#usersTable').DataTable({
      data: users,
      columns: [
        { data: "name" },
        { data: "email" },
        { data: "phone" },
        { data: "company.name" },
        {
          data: null,
          render: function (data, type, row) {
            const favClass = favorites.includes(row.id) ? "favorite" : "";
            return `
              <div class="action-btns">
                <button class="view-btn"> View</button>
                <button class="edit-btn"> Edit</button>
                <button class="delete-btn"> Delete</button>
                <button class="fav-btn ${favClass}">⭐</button>
              </div>
            `;
          }
        }
      ],            
      initComplete: function () {
              document.getElementById("loader").style.display = "none";
            }
    });

    $('#usersTable').on('click', '.view-btn', function () {
      const data = table.row($(this).parents('tr')).data();
      Swal.fire({
        title: data.name,
        html: `
          <p><b>Email:</b> ${data.email}</p>
          <p><b>Phone:</b> ${data.phone}</p>
          <p><b>Company:</b> ${data.company.name}</p>
        `,
        icon: "info"
      });
    });
    $('#usersTable').on('click', '.edit-btn', function () {
      const row = table.row($(this).parents('tr'));
      const data = row.data();

      Swal.fire({
        title: "Edit User",
        html: `
          <input id="swal-name" class="swal2-input" value="${data.name}">
          <input id="swal-email" class="swal2-input" value="${data.email}">
        `,
        preConfirm: () => {
          return {
            name: document.getElementById("swal-name").value,
            email: document.getElementById("swal-email").value
          };
        }
      }).then((result) => {
        if (result.isConfirmed) {
          data.name = result.value.name;
          data.email = result.value.email;
          row.data(data).draw();
          toastr.success("User updated!");
        }
      });
    });

    $('#usersTable').on('click', '.delete-btn', function () {
      const row = table.row($(this).parents('tr'));
      Swal.fire({
        title: "Are you sure?",
        text: "This user will be deleted!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!"
      }).then((result) => {
        if (result.isConfirmed) {
          row.remove().draw();
          toastr.error("User deleted!");
        }
      });
    });
    $('#usersTable').on('click', '.fav-btn', function () {
      const row = table.row($(this).parents('tr')).data();
      if (favorites.includes(row.id)) {
        favorites = favorites.filter(id => id !== row.id);
        $(this).removeClass("favorite");
        toastr.info("Removed from favorites");
      } else {
        favorites.push(row.id);
        $(this).addClass("favorite");
        toastr.success("Added to favorites");
      }
      localStorage.setItem("favorites", JSON.stringify(favorites));
    });
  });
});
  const body = document.body;
  const themeBtn = document.getElementById("theme-toggle");
  function applyTheme(theme) {
    body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    themeBtn.textContent = theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
  }
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
  themeBtn.addEventListener("click", () => {
    const current = body.getAttribute("data-theme");
    const nextTheme = current === "light" ? "dark" : "light";
    applyTheme(nextTheme);
  });
