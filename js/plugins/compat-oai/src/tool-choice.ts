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

import { GenkitError, type GenerateRequest } from 'genkit';

/**
 * The `tool_choice` to send for a request, or `undefined` to send none.
 *
 * Nothing is sent when the request sets no `toolChoice` or the wire request
 * carries no tools. Otherwise the value is sent as given.
 *
 * @param request The Genkit request.
 * @param wireHasTools Whether the request body sent to the API has tools.
 * @throws GenkitError INVALID_ARGUMENT for a `toolChoice` other than `auto`,
 *   `required` or `none`.
 */
export function effectiveToolChoice(
  request: GenerateRequest,
  wireHasTools: boolean
): 'auto' | 'required' | 'none' | undefined {
  const toolChoice: unknown = request.toolChoice;
  if (toolChoice === undefined) return undefined;
  if (
    toolChoice !== 'auto' &&
    toolChoice !== 'required' &&
    toolChoice !== 'none'
  ) {
    throw new GenkitError({
      status: 'INVALID_ARGUMENT',
      message: `Unsupported toolChoice ${JSON.stringify(toolChoice)}: use "auto", "required" or "none".`,
    });
  }
  if (!wireHasTools) return undefined;
  return toolChoice;
}
