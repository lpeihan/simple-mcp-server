#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

class DemoMcpServer {
  constructor() {
    this.server = new Server(
      {
        name: "demo-server",
        version: "1.0.0",
      },
      {
        capabilities: {
          tools: {},
        },
      }
    );

    this.setupToolHandlers();
  }

  setupToolHandlers() {
    // 注册 tools/list 处理器
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: "add",
            description: "Add two numbers",
            inputSchema: {
              type: "object",
              properties: {
                a: {
                  type: "number",
                  description: "First number",
                },
                b: {
                  type: "number",
                  description: "Second number",
                },
              },
              required: ["a", "b"],
            },
          },
          {
            name: "greeting",
            description: "Generate a greeting message",
            inputSchema: {
              type: "object",
              properties: {
                name: {
                  type: "string",
                  description: "Name to greet",
                },
              },
              required: ["name"],
            },
          },
        ],
      };
    });

    // 注册 tools/call 处理器
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      const { name, arguments: args } = request.params;

      try {
        switch (name) {
          case "add": {
            const { a, b } = args;
            if (typeof a !== "number" || typeof b !== "number") {
              throw new Error("Both a and b must be numbers");
            }
            return {
              content: [
                {
                  type: "text",
                  text: `The result of ${a} + ${b} is ${a + b}`,
                },
              ],
            };
          }

          case "greeting": {
            const { name: userName } = args;
            if (typeof userName !== "string") {
              throw new Error("Name must be a string");
            }
            return {
              content: [
                {
                  type: "text",
                  text: `Hello, ${userName}! Welcome to our demo MCP server.`,
                },
              ],
            };
          }

          default:
            throw new Error(`Unknown tool: ${name}`);
        }
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error.message}`,
            },
          ],
          isError: true,
        };
      }
    });
  }

  async run() {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);

    console.error("demo-server v1.0.0 JSON-RPC MCP server started");
  }
}

// 启动 MCP server
const server = new DemoMcpServer();
server.run().catch(console.error);
