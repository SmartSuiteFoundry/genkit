/**
 * Copyright 2026 Google LLC
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

import type { GenerateRequest, GenkitSchema } from 'genkit';
import type { ModelAction, ModelReference } from 'genkit/model';
import { model } from 'genkit/plugin';
import OpenAI from 'openai';
import type { PluginOptions } from '../index.js';
import { openAIModelRunner, type InternalModelOptions } from '../model.js';
import { openAIResponsesModelRunner } from '../responses.js';
import { toModelName } from '../utils.js';
import { isNonStreamingResponsesModel, resolveTransport } from './transport.js';

/**
 * Defines an OpenAI text model that serves each request over Chat Completions
 * or the Responses API, as the request's transport resolves.
 */
export function defineOpenAIModel<
  CustomOptions extends GenkitSchema = GenkitSchema,
>(params: {
  name: string;
  client: OpenAI;
  modelRef: ModelReference<CustomOptions>;
  pluginOptions: PluginOptions & InternalModelOptions;
}): ModelAction {
  const { name, client, modelRef, pluginOptions } = params;
  const modelName = toModelName(name, pluginOptions.name);
  const chatRunner = openAIModelRunner(
    modelName,
    client,
    undefined,
    pluginOptions,
    undefined,
    modelRef.info
  );
  const responsesRunner = openAIResponsesModelRunner(
    modelName,
    client,
    pluginOptions,
    { streaming: !isNonStreamingResponsesModel(modelName) }
  );
  return model(
    {
      name: modelRef.name,
      ...modelRef.info,
      configSchema: modelRef.configSchema,
    },
    (request, options) => {
      const transport = resolveTransport({
        config: request.config,
        modelName,
        baseURL: client.baseURL,
      });
      if (transport === 'responses') {
        return responsesRunner(request, options);
      }
      const { timeout, ...config }: GenerateRequest['config'] =
        request.config ?? {};
      return chatRunner({ ...request, config }, { ...options, timeout });
    }
  );
}
