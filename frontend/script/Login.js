function userLogin() {
  const userIdInput = document.getElementById("userID").value;
  const userPassInput = document.getElementById("userPass").value;

  if (userIdInput == "" || userPassInput == "") {
    alert("ID dan Password Harus di isi!");
    return false;
  }

  return true;
}

document.getElementById("loginForm").addEventListener("submit", function (e) {
  const userID = this.userID.value.trim();
  const userPass = this.userPass.value.trim();

  if (!userID || !userPass) {
    e.preventDefault(); // cegah form dikirim
    alert("User ID dan Password tidak boleh kosong!");
  }
});
