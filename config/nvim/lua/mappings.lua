require "nvchad.mappings"

-- add yours here

local map = vim.keymap.set

map("n", ";", ":", { desc = "CMD enter command mode" })
map("i", "jk", "<ESC>")

-- <Space>e toggles the file tree instead of focusing it
map("n", "<leader>e", "<cmd>NvimTreeToggle<CR>", { desc = "nvimtree toggle window" })

-- neotest
map("n", "<leader>tt", function()
  require("neotest").run.run()
end, { desc = "run nearest test" })
map("n", "<leader>tf", function()
  require("neotest").run.run(vim.fn.expand "%")
end, { desc = "run test file" })
map("n", "<leader>ta", function()
  require("neotest").run.run(vim.fn.getcwd())
end, { desc = "run all tests" })
map("n", "<leader>to", function()
  require("neotest").output.open { enter = true }
end, { desc = "test output" })
map("n", "<leader>ts", function()
  require("neotest").summary.toggle()
end, { desc = "test summary" })
map("n", "<leader>tS", function()
  require("neotest").run.stop()
end, { desc = "stop test" })

-- go run
map("n", "<leader>gr", function()
  require("nvchad.term").runner {
    pos = "sp",
    id = "goRunFileTerm",
    cmd = "go run " .. vim.fn.expand "%:p:S",
  }
end, { desc = "go run current file" })

map("n", "<leader>grf", function()
  require("nvchad.term").runner {
    pos = "sp",
    id = "goRunTerm",
    cmd = "go run .",
  }
end, { desc = "go run (current package)" })

-- map({ "n", "i", "v" }, "<C-s>", "<cmd> w <cr>")
