return {
  -- register NvimTreeOpen so the startup autocmd can lazy-load nvim-tree
  {
    "nvim-tree/nvim-tree.lua",
    cmd = { "NvimTreeToggle", "NvimTreeFocus", "NvimTreeOpen" },
  },

  {
    "folke/which-key.nvim",
    lazy = false,
    opts = {
      delay = 0,
      defer = function()
        return true
      end,
    },
    config = function(_, opts)
      if vim.g.base46_cache then
        local cache = vim.g.base46_cache .. "whichkey"
        if vim.fn.filereadable(cache) == 1 then
          dofile(cache)
        end
      end

      require("which-key").setup(opts)

      local State = require "which-key.state"
      local Triggers = require "which-key.triggers"

      local execute = State.execute
      State.execute = function(state, key, node)
        if key == "<Space>" and node == nil then
          local mode = state.mode
          Triggers.suspended[mode] = nil
          Triggers.attach(mode)
          return
        end
        return execute(state, key, node)
      end
    end,
  },

  {
    "stevearc/conform.nvim",
    event = "BufWritePre", -- required for format_on_save
    opts = require "configs.conform",
  },

  -- These are some examples, uncomment them if you want to see them work!
  {
    "neovim/nvim-lspconfig",
    config = function()
      require "configs.lspconfig"
    end,
  },

  -- blink.cmp (disables nvim-cmp via the NvChad lazyspec)
  { import = "nvchad.blink.lazyspec" },

  {
    "nvim-treesitter/nvim-treesitter",
    opts = function()
      local opts = require "nvchad.configs.treesitter"
      vim.list_extend(opts.ensure_installed, { "go", "gomod" })
      return opts
    end,
  },

  -- golangci-lint v2 is auto-detected by nvim-lint
  {
    "mfussenegger/nvim-lint",
    event = { "BufReadPost", "BufNewFile" },
    config = function()
      require("lint").linters_by_ft = {
        go = { "golangcilint" },
      }
    end,
  },

  {
    "nvim-neotest/neotest",
    dependencies = {
      "nvim-neotest/neotest-go",
      "nvim-neotest/nvim-nio",
      "antoinemadec/FixCursorHold.nvim",
    },
    opts = function()
      return {
        adapters = {
          require "neotest-go" {
            experimental = { test_table = true },
            args = { "-count=1", "-timeout=60s" },
          },
        },
      }
    end,
  },

  {
    "alibi85/blade-runner.nvim",
    lazy = false,
    priority = 1000,
    opts = {
      rainbow_brackets = true,
      sql_strings = true,
      transparent = false,
      terminal_colors = true,
    },
    config = function(_, opts)
      require("blade-runner").setup(opts)
      vim.cmd.colorscheme("blade-runner")
    end,
  },
}
