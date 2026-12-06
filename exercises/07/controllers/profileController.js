export async function getProfile(request, response) {
  response.json(request.user);
}
