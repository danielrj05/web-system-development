import componentModel from '../models/componentModel.js';
import { componentSchema, idSchema } from '../db/componentSchema.js';

// El usuario siempre sale de request.user (lo pone userExtractor), nunca del cuerpo de la petición

export async function getComponents(request, response) {
  const components = await componentModel.getAll(request.user.id);
  response.json(components);
}

export async function getComponentById(request, response) {
  const idResult = idSchema.safeParse(Number(request.params.id));
  if (idResult.error) {
    return response.status(400).json({ error: 'invalid id' });
  }

  const component = await componentModel.getById(idResult.data, request.user.id);
  if (!component) {
    return response.status(404).json({ error: 'component not found' });
  }

  response.json(component);
}

export async function createComponent(request, response) {
  const result = componentSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const newComponent = await componentModel.create(result.data, request.user.id);
  response.status(201).json(newComponent);
}

export async function updateComponent(request, response) {
  const idResult = idSchema.safeParse(Number(request.params.id));
  if (idResult.error) {
    return response.status(400).json({ error: 'invalid id' });
  }

  const result = componentSchema.safeParse(request.body);
  if (result.error) {
    return response.status(400).json(result.error.issues);
  }

  const updatedComponent = await componentModel.update(
    idResult.data,
    result.data,
    request.user.id
  );
  if (!updatedComponent) {
    return response.status(404).json({ error: 'component not found' });
  }

  response.json(updatedComponent);
}

export async function deleteComponent(request, response) {
  const idResult = idSchema.safeParse(Number(request.params.id));
  if (idResult.error) {
    return response.status(400).json({ error: 'invalid id' });
  }

  const deletedComponent = await componentModel.remove(idResult.data, request.user.id);
  if (!deletedComponent) {
    return response.status(404).json({ error: 'component not found' });
  }

  response.status(204).end();
}
